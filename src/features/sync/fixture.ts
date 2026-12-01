// Invented sample for the monthly sync, laid out like the committee's workbook (no real names, phones or amounts).
// Columns: A apartment, B name, C phone, D..J Jan-Jul, K "אוגוסט", L the levy ("אוקטובר" again), M Sep, N Oct, O Nov,
// P blank, Q Dec, R total, S..AD the EV block.
import { HEBREW_MONTHS as MONTHS } from '../../lib/he'
import { INCOME_HEADER } from '../import/fixture'
import type { DbPayment, SyncDb } from './compare'

function row(cells: Record<number, unknown>): unknown[] {
  const r: unknown[] = []
  for (const [col, value] of Object.entries(cells)) r[Number(col)] = value
  return r
}
const span = (from: number, values: readonly unknown[]): Record<number, unknown> =>
  Object.fromEntries(values.map((v, i) => [from + i, v]))

export const syncIncomeFixture: unknown[][] = [
  row({ 7: 'תשלומי ועד בית', 9: 2026, 18: 'עמדת הטענה חשמלית' }),
  row(span(18, MONTHS)),
  INCOME_HEADER,
  // Apartment 1: every month to November, the levy (500) and October in the same month.
  row({ 0: 1, 1: 'דייר א', 2: '050-0000001', ...span(3, [300, 300, 300, 300, 300, 300, 300, 300, 500, 300, 300, 300]), 17: 4100 }),
  // Apartment 2: three months, and a second payer row adding 100 in February.
  row({ 0: 2, 1: 'דייר ב', 2: '050-0000002', ...span(3, [300, 300, 300]), 17: 900 }),
  // Apartment 3: the EV apartment.
  row({ 0: 3, 1: 'דייר ג', 2: '050-0000003', 3: 300, 17: 300, ...span(18, [100, 50]) }),
  // Apartment 4: January and a December prepayment.
  row({ 0: 4, 1: 'דייר ד', 2: '050-0000004', 3: 300, 16: 300, 17: 600 }),
  row({ 0: 2, 1: 'דיירת ב2', 2: '050-0000005', 4: 100, 17: 100 }),
  row({ 0: 'סה"כ', ...span(3, [1200, 700, 600]), 17: 6000 }),
  [],
  row({ 17: 'סה"כ טעינה', ...span(18, [100, 50]) }),
]

const pay = (id: string, apartment: number, month: string, amount: number, source = 'import', extra: Partial<DbPayment> = {}): DbPayment =>
  ({ id, apartment, month: `2026-${month}`, paidMonth: `2026-${month}`, amount, source, proof: false, special: false, ev: false, ...extra })

/** The system's side of 2026 for the fixture. */
export function syncDbFixture(): SyncDb {
  return {
    apartments: [1, 2, 3, 4, 5],
    chargers: [],
    payments: [
      pay('p01', 1, '01', 300), // identical
      pay('p02', 1, '02', 300, 'manual'), // identical (manual, but the same)
      pay('p03', 1, '03', 250), // changed, imported → apply
      pay('p04', 1, '04', 200, 'manual'), // changed, manual → keep
      pay('p05', 1, '05', 280, 'import', { proof: true }), // changed, has a proof → keep
      pay('p10', 1, '10', 800), // identical: October 300 + the levy 500
      pay('p21', 2, '01', 300), // identical
      pay('p22', 2, '02', 300), // changed: the second payer's 100
      pay('p24', 2, '04', 300, 'manual'), // in the system only
      pay('p31', 3, '01', 300), // identical
      pay('p3e', 3, '01', 100, 'import', { ev: true }), // EV identical
      pay('p51', 5, '01', 300, 'auto'), // standing order, in the system only
    ],
    evCharges: [{ apartment: 3, month: '2026-01', amount: 100 }],
    fees: [],
    standingOrders: [],
    currentMonth: '2026-11',
  }
}
