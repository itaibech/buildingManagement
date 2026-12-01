// Turns approved diffs into the operations rpc('apply_excel_sync') applies, with the approval defaults and the summary.
// Standing-order months are modelled like the server: after the run, apply_standing_orders sets the month's auto row
// to max(0, fee - fee-type payments), so the plan aims the fee-type payments at the workbook amount and the auto row
// drops out; when the workbook amount is below the fee, the month can't be applied automatically.
import { toAgorot, toShekels, type DbPayment, type Diff, type Flag, type Kind, type Status, type SyncDb } from './compare'

export type Op =
  | { op: 'insert'; kind: Kind; apartment: number; month: string; amount: number }
  | { op: 'update'; kind: Kind; id: string; apartment: number; from: number; amount: number; override: boolean }
  | { op: 'delete'; kind: Kind; id: string; apartment: number; from: number; override: boolean }
  | { op: 'ev_charge'; apartment: number; month: string; amount: number }
/** The cell total the preview saw (shekels); the server refuses the run when it changed since. */
export interface Check { apartment: number; month: string; kind: Kind; total: number }
export interface Choice { apply: boolean; override: boolean }
/** Why a diff can't be applied: not in the system / archived, below a standing order's fee, a proof would reach 0, ... */
export type Block = 'unknown' | 'belowFee' | 'auto' | 'proofZero' | 'protected'

const sum = (rows: DbPayment[]): number => rows.reduce((s, r) => s + r.amount, 0)
const isImport = (r: DbPayment): boolean => r.source === 'import' && !r.special
/** Rows an override may also change: manual entries and the EV meter import. Never settlements, specials or standing orders. */
const isOverridable = (r: DbPayment): boolean => (r.source === 'manual' || r.source === 'ev-import') && !r.special
/** What standing_order_due counts as paid: imported and manual fee payments, not settlements or specials. */
const isFeeType = (r: DbPayment): boolean => (r.source === 'import' || r.source === 'manual') && !r.special
/** Auto rows of a standing-order month: the server recomputes them, so they are neither fixed nor edited. */
const recomputed = (d: Diff, r: DbPayment): boolean => d.so !== undefined && r.source === 'auto'

/** Proof-bearing rows first (they grow and shrink in place), then imported rows, then the largest. */
const order = (a: DbPayment, b: DbPayment): number =>
  Number(b.proof) - Number(a.proof) || Number(isImport(b)) - Number(isImport(a)) || b.amount - a.amount

function shrink(d: Diff, rows: DbPayment[], need: number): Op[] | null {
  const ops: Op[] = []
  let left = need
  for (const r of [...rows].reverse()) {
    if (left <= 0) break
    const cut = Math.min(r.amount, left)
    if (cut === 0) continue
    if (r.proof && r.amount - cut === 0) return null
    left -= cut
    const base = { kind: d.kind, id: r.id, apartment: d.apartment, from: toShekels(r.amount), override: !isImport(r) }
    ops.push(r.amount - cut === 0 ? { op: 'delete', ...base } : { op: 'update', ...base, amount: toShekels(r.amount - cut) })
  }
  return ops
}

function split(d: Diff, override: boolean): { mod: DbPayment[]; fixed: DbPayment[] } {
  const live = d.rows.filter((r) => !recomputed(d, r))
  const mod = live.filter((r) => isImport(r) || (override && isOverridable(r))).sort(order)
  return { mod, fixed: live.filter((r) => !mod.includes(r)) }
}

function paymentOps(d: Diff, override: boolean): Op[] | null {
  const { mod, fixed } = split(d, override)
  const want = (d.excel ?? 0) - sum(fixed)
  if (want < 0) return null
  if (d.so && want + sum(fixed.filter(isFeeType)) < d.so.fee) return null
  const cur = sum(mod)
  if (want === cur) return []
  if (want < cur) return shrink(d, mod, cur - want)
  const first = mod[0]
  if (!first) return [{ op: 'insert', kind: d.kind, apartment: d.apartment, month: `${d.month}-01`, amount: toShekels(want) }]
  return [{ op: 'update', kind: d.kind, id: first.id, apartment: d.apartment, from: toShekels(first.amount),
    amount: toShekels(first.amount + want - cur), override: !isImport(first) }]
}

/** What applying the diff does, or null when it can't without touching protected rows (then `override` may help). */
export function planOps(d: Diff, override = false): Op[] | null {
  if (d.unknownApartment || d.status === 'identical') return null
  const ops = paymentOps(d, override)
  if (!ops) return null
  if (d.charge && d.charge.db !== d.charge.excel) ops.push({ op: 'ev_charge', apartment: d.apartment, month: `${d.month}-01`, amount: toShekels(d.charge.excel) })
  return ops
}

export const needsOverride = (d: Diff): boolean => planOps(d, false) === null && planOps(d, true) !== null
export const canApply = (d: Diff): boolean => planOps(d, false) !== null || planOps(d, true) !== null

/** Why the diff can't be applied, or null when it can. */
export function blockOf(d: Diff): Block | null {
  if (d.unknownApartment) return 'unknown'
  if (d.status === 'identical' || canApply(d)) return null
  const { fixed } = split(d, true)
  const special = sum(fixed.filter((r) => !isFeeType(r)))
  if (d.so && (d.excel ?? 0) - special < d.so.fee) return 'belowFee'
  if (d.rows.some((r) => r.proof) && (d.excel ?? 0) < d.db) return 'proofZero'
  return d.flags.includes('auto') ? 'auto' : 'protected'
}

const PROTECTED: Flag[] = ['manual', 'proof', 'auto', 'special', 'evImport', 'shifted']
export const isProtected = (d: Diff): boolean => d.flags.some((f) => PROTECTED.includes(f))

/**
 * Defaults: new → apply; changed → apply only when every row came from the import; in the system only → keep.
 * EV of a charger apartment is kept: its charges come from the meter readings.
 */
export function defaultChoice(d: Diff): Choice {
  if (d.kind === 'ev' && d.charger) return { apply: false, override: false }
  if (d.status === 'new') return { apply: canApply(d) && !d.flags.includes('shifted'), override: false }
  if (d.status === 'changed') return { apply: !isProtected(d) && planOps(d, false) !== null, override: false }
  return { apply: false, override: false }
}

export function defaultChoices(diffs: Diff[]): Record<string, Choice> {
  return Object.fromEntries(diffs.filter((d) => d.status !== 'identical').map((d) => [d.key, defaultChoice(d)]))
}

function approved(diffs: Diff[], choices: Record<string, Choice>): { d: Diff; ops: Op[] }[] {
  return diffs.flatMap((d) => {
    const c = choices[d.key]
    const ops = c?.apply ? planOps(d, c.override) : null
    return ops && ops.length > 0 ? [{ d, ops }] : []
  })
}

/** The approved operations, in the order of the diffs. */
export const approvedOps = (diffs: Diff[], choices: Record<string, Choice>): Op[] => approved(diffs, choices).flatMap((a) => a.ops)

/** The current total of every cell an approved operation touches, for the server's staleness check. */
export const approvedChecks = (diffs: Diff[], choices: Record<string, Choice>): Check[] =>
  approved(diffs, choices).map(({ d }) => ({ apartment: d.apartment, month: `${d.month}-01`, kind: d.kind, total: toShekels(d.db) }))

// ---------------------------------------------------------------- what the cell becomes

/** How much an operation adds to the cell's payments (agorot). */
function paidDelta(o: Op): number {
  if (o.op === 'insert') return toAgorot(o.amount)
  if (o.op === 'update') return toAgorot(o.amount) - toAgorot(o.from)
  if (o.op === 'delete') return -toAgorot(o.from)
  return 0
}

/** The cell total after the operations and the standing-order recompute (agorot). */
export function totalAfter(d: Diff, ops: Op[]): number {
  const paid = ops.reduce((s, o) => s + paidDelta(o), 0)
  if (!d.so) return d.db + paid
  const autoNow = sum(d.rows.filter((r) => r.source === 'auto'))
  const feePaid = sum(d.rows.filter(isFeeType)) + paid
  return d.db + paid - autoNow + Math.max(0, d.so.fee - feePaid)
}

export interface AptSummary { apartment: number; before: number; after: number; charges: number; balance: number }
export interface SyncSummary { added: number; updated: number; removed: number; identical: number; ops: number; apartments: AptSummary[] }

/** Counts of the approved diffs, and per apartment the year's payments before / after (agorot) and the balance effect. */
export function summarize(diffs: Diff[], choices: Record<string, Choice>, db: SyncDb): SyncSummary {
  const before = new Map<number, number>()
  for (const p of db.payments) before.set(p.apartment, (before.get(p.apartment) ?? 0) + toAgorot(p.amount))
  const apts = new Map<number, AptSummary>()
  const list = approved(diffs, choices)
  for (const { d, ops } of list) {
    const b = before.get(d.apartment) ?? 0
    const s = apts.get(d.apartment) ?? { apartment: d.apartment, before: b, after: b, charges: 0, balance: 0 }
    s.after += totalAfter(d, ops) - d.db
    for (const o of ops) if (o.op === 'ev_charge') s.charges += toAgorot(o.amount) - (d.charge?.db ?? 0)
    s.balance = s.after - s.before - s.charges
    apts.set(d.apartment, s)
  }
  const count = (st: Status): number => list.filter((a) => a.d.status === st).length
  return { added: count('new'), updated: count('changed'), removed: count('system'), identical: diffs.filter((d) => d.status === 'identical').length,
    ops: list.reduce((n, a) => n + a.ops.length, 0), apartments: [...apts.values()].sort((a, b) => a.apartment - b.apartment) }
}
