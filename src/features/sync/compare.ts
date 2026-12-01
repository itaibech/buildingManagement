// Monthly sync: the workbook's payments and EV charging per apartment-month, compared with what the system holds for
// that year. Pure; money is in agorot inside. Planning the operations lives in plan.ts.
import { monthIndex, type ColumnMap, type IncomeSheet } from '../import/parseWorkbook'

export type Kind = 'fee' | 'ev'
export type Status = 'identical' | 'new' | 'changed' | 'system'
export type Flag = 'manual' | 'proof' | 'auto' | 'special' | 'evImport' | 'shifted'

/**
 * A payment of the year, landed in its month the way the ledger lands it (for_month, else paid_on). `paidMonth` is
 * paid_on's month: when it differs (a settlement or special payment for another month), both months are flagged.
 */
export interface DbPayment {
  id: string; apartment: number; month: string; paidMonth: string; amount: number; source: string
  proof: boolean; special: boolean; ev: boolean
}
/** The main workbook's EV charge of an apartment-month (kind 'extra', EV label, source 'import'). */
export interface DbEvCharge { apartment: number; month: string; amount: number }
export interface DbFee { apartment: number; month: string; amount: number }
/** An apartment paying by standing order from `from` ('YYYY-MM'). */
export interface DbStandingOrder { apartment: number; from: string }
export interface SyncDb {
  /** Apartments that can be synced (archived ones are left out). */
  apartments: number[]; chargers: number[]; payments: DbPayment[]; evCharges: DbEvCharge[]
  fees: DbFee[]; standingOrders: DbStandingOrder[]
  /** The billing month in Israel ('YYYY-MM'): standing orders are recomputed up to it. */
  currentMonth: string
}

export interface ExcelCell { apartment: number; month: string; kind: Kind; amount: number; levy: number }

export interface Diff {
  key: string; apartment: number; month: string; kind: Kind; status: Status
  /** Agorot. excel is null when the workbook cell is empty; db is the cell's current total (the staleness check). */
  excel: number | null; db: number; levy: number
  flags: Flag[]; rows: DbPayment[]
  /** EV of an apartment without a charger: the imported charge (agorot) next to the workbook's amount. */
  charge?: { db: number; excel: number }
  /** A standing-order month: the auto row is recomputed as max(0, fee - fee-type payments) after any change. */
  so?: { fee: number }
  charger: boolean
  unknownApartment: boolean
}

export const toAgorot = (n: number): number => Math.round(n * 100)
export const toShekels = (a: number): number => a / 100
export const keyOf = (apartment: number, month: string, kind: Kind): string => `${apartment}|${month}|${kind}`
const rebase = (month: string, year: number): string => `${year}-${month.slice(5, 7)}`
const ym = (year: number, idx: number): string => `${year}-${String(idx + 1).padStart(2, '0')}`

// ---------------------------------------------------------------- the workbook side

/** The month a levy column most likely belongs to: its header is a month name ("אוקטובר" next to October's date). */
export function defaultLevyMonths(columns: ColumnMap[], year: number): Record<number, string | null> {
  const out: Record<number, string | null> = {}
  for (const c of columns) {
    if (c.proposal.kind !== 'levy') continue
    const m = monthIndex(c.header)
    out[c.col] = c.proposal.month ? rebase(c.proposal.month, year) : m >= 0 ? ym(year, m) : null
  }
  return out
}

/** Levy columns still without a month: they must get one before anything is applied. */
export const missingLevyMonths = (columns: ColumnMap[], levy: Record<number, string | null>): ColumnMap[] =>
  columns.filter((c) => c.proposal.kind === 'levy' && !levy[c.col])

function add(acc: Map<string, ExcelCell>, apartment: number, month: string, kind: Kind, amount: number, levy: number): void {
  const k = keyOf(apartment, month, kind)
  const cur = acc.get(k) ?? { apartment, month, kind, amount: 0, levy: 0 }
  acc.set(k, { ...cur, amount: cur.amount + amount, levy: cur.levy + levy })
}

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

// ---------------------------------------------------------------- the system side

const kindOf = (p: DbPayment): Kind => (p.ev ? 'ev' : 'fee')

function flagsOf(rows: DbPayment[], shifted: boolean): Flag[] {
  const f = new Set<Flag>()
  for (const r of rows) {
    if (r.source === 'manual') f.add('manual')
    if (r.source === 'auto') f.add('auto')
    if (r.source === 'ev-import') f.add('evImport')
    if (r.proof) f.add('proof')
    if (r.special) f.add('special')
  }
  if (shifted) f.add('shifted')
  return [...f]
}

function groupRows(db: SyncDb): { rows: Map<string, DbPayment[]>; shifted: Set<string> } {
  const rows = new Map<string, DbPayment[]>()
  const shifted = new Set<string>()
  for (const p of db.payments) {
    const k = keyOf(p.apartment, p.month, kindOf(p))
    rows.set(k, [...(rows.get(k) ?? []), { ...p, amount: toAgorot(p.amount) }])
    if (p.paidMonth !== p.month) {
      shifted.add(k)
      shifted.add(keyOf(p.apartment, p.paidMonth, kindOf(p)))
    }
  }
  return { rows, shifted }
}

function sums<T extends { apartment: number; month: string; amount: number }>(list: T[], kind: Kind): Map<string, number> {
  const out = new Map<string, number>()
  for (const c of list) out.set(keyOf(c.apartment, c.month, kind), (out.get(keyOf(c.apartment, c.month, kind)) ?? 0) + toAgorot(c.amount))
  return out
}

/** The fee of a standing-order month the server recomputes (from the order's start through the current month), else null. */
function standingOrderFee(db: SyncDb, fees: Map<string, number>, apartment: number, month: string): number | null {
  const so = db.standingOrders.find((s) => s.apartment === apartment)
  if (!so || month < so.from || month > db.currentMonth) return null
  return fees.get(keyOf(apartment, month, 'fee')) ?? 0
}

function statusOf(excel: number | null, db: number, rows: DbPayment[], charge: Diff['charge']): Status | null {
  if (excel === null) return db > 0 || (charge?.db ?? 0) > 0 ? 'system' : null
  if (rows.length === 0 || db === 0) return 'new'
  return excel === db && (!charge || charge.db === charge.excel) ? 'identical' : 'changed'
}

interface Ctx { db: SyncDb; rows: Map<string, DbPayment[]>; shifted: Set<string>; charges: Map<string, number>; fees: Map<string, number> }

function diffAt(key: string, cell: ExcelCell | undefined, ctx: Ctx): Diff | null {
  const [apt, month, kind] = key.split('|') as [string, string, Kind]
  const apartment = Number(apt)
  const r = ctx.rows.get(key) ?? []
  const total = r.reduce((s, x) => s + x.amount, 0)
  const excel = cell ? cell.amount : null
  const charger = ctx.db.chargers.includes(apartment)
  const charge = kind === 'ev' && !charger ? { db: ctx.charges.get(key) ?? 0, excel: excel ?? 0 } : undefined
  const status = statusOf(excel, total, r, charge)
  if (!status) return null
  const fee = kind === 'fee' ? standingOrderFee(ctx.db, ctx.fees, apartment, month) : null
  return {
    key, apartment, month, kind, status, excel, db: total, levy: cell?.levy ?? 0, flags: flagsOf(r, ctx.shifted.has(key)), rows: r,
    charge, so: fee === null ? undefined : { fee }, charger, unknownApartment: !ctx.db.apartments.includes(apartment),
  }
}

/** One diff per apartment-month-kind that the workbook or the system has money in. */
export function compare(cells: ExcelCell[], db: SyncDb): Diff[] {
  const { rows, shifted } = groupRows(db)
  const ctx: Ctx = { db, rows, shifted, charges: sums(db.evCharges, 'ev'), fees: sums(db.fees, 'fee') }
  const byKey = new Map(cells.map((c) => [keyOf(c.apartment, c.month, c.kind), c]))
  const out: Diff[] = []
  for (const key of new Set([...byKey.keys(), ...rows.keys(), ...ctx.charges.keys()])) {
    const d = diffAt(key, byKey.get(key), ctx)
    if (d) out.push(d)
  }
  return out.sort((a, b) => a.apartment - b.apartment || a.month.localeCompare(b.month) || a.kind.localeCompare(b.kind))
}
