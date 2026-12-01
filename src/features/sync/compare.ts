// Monthly sync: the workbook's payments and EV charging per apartment-month, compared with what the system holds for
// that year, then turned into the operations rpc('apply_excel_sync') applies. Pure; money is in agorot inside.
import { HEBREW_MONTHS } from '../../lib/he'
import type { ColumnMap, IncomeSheet } from '../import/parseWorkbook'

export type Kind = 'fee' | 'ev'
export type Status = 'identical' | 'new' | 'changed' | 'system'
export type Flag = 'manual' | 'proof' | 'auto' | 'special' | 'evImport'

/** A payment of the year, landed in its month the way the ledger lands it (for_month, else paid_on). */
export interface DbPayment {
  id: string; apartment: number; month: string; amount: number; source: string
  proof: boolean; special: boolean; ev: boolean
}
/** The main workbook's EV charge of an apartment-month (kind 'extra', EV label, source 'import'). */
export interface DbEvCharge { apartment: number; month: string; amount: number }
export interface SyncDb { apartments: number[]; chargers: number[]; payments: DbPayment[]; evCharges: DbEvCharge[] }

export interface ExcelCell { apartment: number; month: string; kind: Kind; amount: number; levy: number }

export interface Diff {
  key: string; apartment: number; month: string; kind: Kind; status: Status
  /** Agorot. excel is null when the workbook cell is empty. */
  excel: number | null; db: number; levy: number
  flags: Flag[]; rows: DbPayment[]
  /** EV of an apartment without a charger: the imported charge (agorot) next to the workbook's amount. */
  charge?: { db: number; excel: number }
  unknownApartment: boolean
}

export type Op =
  | { op: 'insert'; kind: Kind; apartment: number; month: string; amount: number }
  | { op: 'update'; id: string; apartment: number; from: number; amount: number; override: boolean }
  | { op: 'delete'; id: string; apartment: number; from: number; override: boolean }
  | { op: 'ev_charge'; apartment: number; month: string; amount: number }

export interface Choice { apply: boolean; override: boolean }

export const toAgorot = (n: number): number => Math.round(n * 100)
export const toShekels = (a: number): number => a / 100
const keyOf = (apartment: number, month: string, kind: Kind): string => `${apartment}|${month}|${kind}`
const rebase = (month: string, year: number): string => `${year}-${month.slice(5, 7)}`

// ---------------------------------------------------------------- the workbook side

/** The month a levy column most likely belongs to: its header is a month name ("אוקטובר" next to October's date). */
export function defaultLevyMonths(columns: ColumnMap[], year: number): Record<number, string | null> {
  const out: Record<number, string | null> = {}
  for (const c of columns) {
    if (c.proposal.kind !== 'levy') continue
    const m = HEBREW_MONTHS.indexOf(c.header.trim())
    out[c.col] = c.proposal.month ? rebase(c.proposal.month, year) : m >= 0 ? `${year}-${String(m + 1).padStart(2, '0')}` : null
  }
  return out
}

function add(acc: Map<string, ExcelCell>, apartment: number, month: string, kind: Kind, amount: number, levy: number): void {
  const k = keyOf(apartment, month, kind)
  const cur = acc.get(k) ?? { apartment, month, kind, amount: 0, levy: 0 }
  acc.set(k, { ...cur, amount: cur.amount + amount, levy: cur.levy + levy })
}

/** Month-column type of one column: its month, the levy month, or null (ignored). */
function cellMonth(c: ColumnMap, levyMonths: Record<number, string | null>, year: number): { month: string; levy: boolean } | null {
  if (c.proposal.kind === 'month') return { month: rebase(c.proposal.month, year), levy: false }
  if (c.proposal.kind === 'levy') {
    const m = levyMonths[c.col]
    return m ? { month: rebase(m, year), levy: true } : null
  }
  return null
}

/** Every apartment-month of the workbook: fees (all of an apartment's rows summed, the levy column in its month) and EV. */
export function excelCells(income: IncomeSheet, columns: ColumnMap[], year: number, levyMonths: Record<number, string | null>): ExcelCell[] {
  const acc = new Map<string, ExcelCell>()
  for (const a of income.apartments) {
    for (const c of columns) {
      const at = cellMonth(c, levyMonths, year)
      const amount = toAgorot(a.cells[c.col] ?? 0)
      if (at && amount > 0) add(acc, a.number, at.month, 'fee', amount, at.levy ? amount : 0)
    }
  }
  for (const { apartment, byMonth } of income.ev) {
    for (const [m, amount] of Object.entries(byMonth)) if (amount > 0) add(acc, apartment, rebase(m, year), 'ev', toAgorot(amount), 0)
  }
  return [...acc.values()]
}

// ---------------------------------------------------------------- comparing

function flagsOf(rows: DbPayment[]): Flag[] {
  const f = new Set<Flag>()
  for (const r of rows) {
    if (r.source === 'manual') f.add('manual')
    if (r.source === 'auto') f.add('auto')
    if (r.source === 'ev-import') f.add('evImport')
    if (r.proof) f.add('proof')
    if (r.special) f.add('special')
  }
  return [...f]
}

function groupRows(db: SyncDb): Map<string, DbPayment[]> {
  const out = new Map<string, DbPayment[]>()
  for (const p of db.payments) {
    const k = keyOf(p.apartment, p.month, p.ev ? 'ev' : 'fee')
    out.set(k, [...(out.get(k) ?? []), { ...p, amount: toAgorot(p.amount) }])
  }
  return out
}

function chargeSums(db: SyncDb): Map<string, number> {
  const out = new Map<string, number>()
  for (const c of db.evCharges) {
    const k = keyOf(c.apartment, c.month, 'ev')
    out.set(k, (out.get(k) ?? 0) + toAgorot(c.amount))
  }
  return out
}

function statusOf(excel: number | null, db: number, rows: DbPayment[], charge: Diff['charge']): Status | null {
  if (excel === null) return db > 0 || (charge?.db ?? 0) > 0 ? 'system' : null
  if (rows.length === 0 || db === 0) return 'new'
  return excel === db && (!charge || charge.db === charge.excel) ? 'identical' : 'changed'
}

/** One diff per apartment-month-kind that the workbook or the system has money in. */
export function compare(cells: ExcelCell[], db: SyncDb): Diff[] {
  const rows = groupRows(db)
  const charges = chargeSums(db)
  const byKey = new Map(cells.map((c) => [keyOf(c.apartment, c.month, c.kind), c]))
  const keys = new Set([...byKey.keys(), ...rows.keys(), ...charges.keys()])
  const out: Diff[] = []
  for (const key of keys) {
    const [apt, month, kind] = key.split('|') as [string, string, Kind]
    const apartment = Number(apt)
    const cell = byKey.get(key)
    const r = rows.get(key) ?? []
    const total = r.reduce((s, x) => s + x.amount, 0)
    const excel = cell ? cell.amount : null
    const charge = kind === 'ev' && !db.chargers.includes(apartment) ? { db: charges.get(key) ?? 0, excel: excel ?? 0 } : undefined
    const status = statusOf(excel, total, r, charge)
    if (!status) continue
    out.push({ key, apartment, month, kind, status, excel, db: total, levy: cell?.levy ?? 0, flags: flagsOf(r), rows: r, charge,
      unknownApartment: !db.apartments.includes(apartment) })
  }
  return out.sort((a, b) => a.apartment - b.apartment || a.month.localeCompare(b.month) || a.kind.localeCompare(b.kind))
}

// ---------------------------------------------------------------- planning operations

const isImport = (r: DbPayment): boolean => r.source === 'import' && !r.special
/** Rows an override may also change: manual entries, settlements and the EV meter import. Never standing orders. */
const isOverridable = (r: DbPayment): boolean => !isImport(r) && r.source !== 'auto'

/** Proof-bearing rows first (they grow and shrink in place), then imported rows, then the largest. */
const order = (a: DbPayment, b: DbPayment): number =>
  Number(b.proof) - Number(a.proof) || Number(isImport(b)) - Number(isImport(a)) || b.amount - a.amount

function shrink(rows: DbPayment[], need: number, apartment: number): Op[] {
  const ops: Op[] = []
  let left = need
  for (const r of [...rows].reverse()) {
    if (left <= 0) break
    const cut = Math.min(r.amount, left)
    if (cut === 0) continue
    left -= cut
    const base = { id: r.id, apartment, from: toShekels(r.amount), override: !isImport(r) }
    ops.push(r.amount - cut === 0 && !r.proof ? { op: 'delete', ...base } : { op: 'update', ...base, amount: toShekels(r.amount - cut) })
  }
  return ops
}

function paymentOps(d: Diff, override: boolean): Op[] | null {
  const target = d.excel ?? 0
  const mod = d.rows.filter((r) => isImport(r) || (override && isOverridable(r))).sort(order)
  const fixed = d.rows.filter((r) => !mod.includes(r)).reduce((s, r) => s + r.amount, 0)
  const want = target - fixed
  if (want < 0) return null
  const cur = mod.reduce((s, r) => s + r.amount, 0)
  if (want === cur) return []
  const first = mod[0]
  if (want < cur) return shrink(mod, cur - want, d.apartment)
  if (!first) return [{ op: 'insert', kind: d.kind, apartment: d.apartment, month: `${d.month}-01`, amount: toShekels(want) }]
  return [{ op: 'update', id: first.id, apartment: d.apartment, from: toShekels(first.amount), amount: toShekels(first.amount + want - cur), override: !isImport(first) }]
}

/** What applying the diff does, or null when it can't without touching protected rows (then `override` may help). */
export function planOps(d: Diff, override = false): Op[] | null {
  if (d.unknownApartment || d.status === 'identical') return null
  const ops = paymentOps(d, override)
  if (!ops) return null
  if (d.charge && d.charge.db !== d.charge.excel) ops.push({ op: 'ev_charge', apartment: d.apartment, month: `${d.month}-01`, amount: toShekels(d.charge.excel) })
  return ops
}

const PROTECTED: Flag[] = ['manual', 'proof', 'auto', 'special', 'evImport']
export const isProtected = (d: Diff): boolean => d.flags.some((f) => PROTECTED.includes(f))
/** Applying needs the override: the plain plan would have to change a protected row. */
export const needsOverride = (d: Diff): boolean => planOps(d, false) === null && planOps(d, true) !== null
export const canApply = (d: Diff): boolean => planOps(d, false) !== null || planOps(d, true) !== null

/** Defaults: new → apply; changed → apply only when every row came from the import; in the system only → keep. */
export function defaultChoice(d: Diff): Choice {
  if (d.status === 'new') return { apply: canApply(d), override: false }
  if (d.status === 'changed') return { apply: !isProtected(d) && planOps(d, false) !== null, override: false }
  return { apply: false, override: false }
}

export function defaultChoices(diffs: Diff[]): Record<string, Choice> {
  return Object.fromEntries(diffs.filter((d) => d.status !== 'identical').map((d) => [d.key, defaultChoice(d)]))
}

/** The approved operations, in the order of the diffs. */
export function approvedOps(diffs: Diff[], choices: Record<string, Choice>): Op[] {
  return diffs.flatMap((d) => {
    const c = choices[d.key]
    return c?.apply ? (planOps(d, c.override) ?? []) : []
  })
}

// ---------------------------------------------------------------- summary

export interface AptSummary { apartment: number; before: number; after: number; charges: number; balance: number }
export interface SyncSummary { added: number; updated: number; removed: number; identical: number; ops: number; apartments: AptSummary[] }

/** How much an operation adds to the apartment's payments (agorot). */
function paidDelta(o: Op): number {
  if (o.op === 'insert') return toAgorot(o.amount)
  if (o.op === 'update') return toAgorot(o.amount) - toAgorot(o.from)
  if (o.op === 'delete') return -toAgorot(o.from)
  return 0
}

/** Counts of the approved diffs, and per apartment the year's payments before / after (agorot) and the balance effect. */
export function summarize(diffs: Diff[], choices: Record<string, Choice>, db: SyncDb): SyncSummary {
  const before = new Map<number, number>()
  for (const p of db.payments) before.set(p.apartment, (before.get(p.apartment) ?? 0) + toAgorot(p.amount))
  const apts = new Map<number, AptSummary>()
  const chosen = diffs.filter((d) => choices[d.key]?.apply)
  for (const d of chosen) {
    const s = apts.get(d.apartment) ?? { apartment: d.apartment, before: before.get(d.apartment) ?? 0, after: before.get(d.apartment) ?? 0, charges: 0, balance: 0 }
    for (const o of planOps(d, choices[d.key]?.override) ?? []) {
      s.after += paidDelta(o)
      if (o.op === 'ev_charge') s.charges += toAgorot(o.amount) - (d.charge?.db ?? 0)
    }
    s.balance = s.after - s.before - s.charges
    apts.set(d.apartment, s)
  }
  const count = (st: Status): number => chosen.filter((d) => d.status === st).length
  return { added: count('new'), updated: count('changed'), removed: count('system'), identical: diffs.filter((d) => d.status === 'identical').length,
    ops: approvedOps(diffs, choices).length, apartments: [...apts.values()].sort((a, b) => a.apartment - b.apartment) }
}
