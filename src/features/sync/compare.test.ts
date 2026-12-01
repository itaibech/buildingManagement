import { describe, expect, it } from 'vitest'
import { parseIncomeSheet } from '../import/parseWorkbook'
import { compare, defaultLevyMonths, excelCells, missingLevyMonths, type DbPayment, type Diff, type SyncDb } from './compare'
import { approvedChecks, approvedOps, blockOf, canApply, defaultChoices, needsOverride, planOps, summarize, totalAfter, type Op } from './plan'
import { syncDbFixture, syncIncomeFixture } from './fixture'

const income = parseIncomeSheet(syncIncomeFixture)
const levy = defaultLevyMonths(income.columns, 2026)
const cells = excelCells(income, income.columns, 2026, levy)

function diffs(db: SyncDb = syncDbFixture()): Map<string, Diff> {
  return new Map(compare(cells, db).map((d) => [d.key, d]))
}
const at = (m: Map<string, Diff>, key: string): Diff => {
  const d = m.get(key)
  if (!d) throw new Error(`no diff ${key}`)
  return d
}

/** Applies operations to the in-memory system the way apply_excel_sync does. */
function applyOps(db: SyncDb, ops: Op[]): SyncDb {
  let payments: DbPayment[] = db.payments.map((p) => ({ ...p }))
  let evCharges = db.evCharges.map((c) => ({ ...c }))
  ops.forEach((o, i) => {
    if (o.op === 'insert') payments.push({ id: `n${i}`, apartment: o.apartment, month: o.month.slice(0, 7), paidMonth: o.month.slice(0, 7), amount: o.amount, source: 'import', proof: false, special: false, ev: o.kind === 'ev' })
    if (o.op === 'update') payments = payments.map((p) => (p.id === o.id ? { ...p, amount: o.amount } : p))
    if (o.op === 'delete') payments = payments.filter((p) => p.id !== o.id)
    if (o.op === 'ev_charge') {
      evCharges = evCharges.filter((c) => !(c.apartment === o.apartment && c.month === o.month.slice(0, 7)))
      if (o.amount > 0) evCharges.push({ apartment: o.apartment, month: o.month.slice(0, 7), amount: o.amount })
    }
  })
  return { ...db, payments, evCharges }
}

describe('excelCells', () => {
  it('puts the levy column in its month, sums extra payer rows and reads EV and a December prepayment', () => {
    expect(levy[11]).toBe('2026-10')
    const byKey = new Map(cells.map((c) => [`${c.apartment}|${c.month}|${c.kind}`, c]))
    expect(byKey.get('1|2026-10|fee')).toMatchObject({ amount: 80000, levy: 50000 })
    expect(byKey.get('2|2026-02|fee')?.amount).toBe(40000)
    expect(byKey.get('3|2026-02|ev')?.amount).toBe(5000)
    expect(byKey.get('4|2026-12|fee')?.amount).toBe(30000)
    expect(byKey.has('1|2026-12|fee')).toBe(false)
  })

  it('leaves out a levy column with no month chosen', () => {
    const none = excelCells(income, income.columns, 2026, { 11: null })
    expect(none.find((c) => c.apartment === 1 && c.month === '2026-10')?.amount).toBe(30000)
  })
})

describe('compare', () => {
  const m = diffs()
  it('classifies identical, new, changed and system-only cells', () => {
    expect(at(m, '1|2026-01|fee').status).toBe('identical')
    expect(at(m, '1|2026-02|fee').status).toBe('identical')
    expect(at(m, '1|2026-10|fee').status).toBe('identical')
    expect(at(m, '3|2026-01|ev').status).toBe('identical')
    expect(at(m, '1|2026-06|fee').status).toBe('new')
    expect(at(m, '4|2026-12|fee').status).toBe('new')
    expect(at(m, '3|2026-02|ev')).toMatchObject({ status: 'new', excel: 5000, db: 0, charge: { db: 0, excel: 5000 } })
    expect(at(m, '1|2026-03|fee')).toMatchObject({ status: 'changed', excel: 30000, db: 25000 })
    expect(at(m, '2|2026-02|fee')).toMatchObject({ status: 'changed', excel: 40000, db: 30000 })
    expect(at(m, '2|2026-04|fee')).toMatchObject({ status: 'system', excel: null, db: 30000, flags: ['manual'] })
    expect(at(m, '5|2026-01|fee').flags).toEqual(['auto'])
  })

  it('marks manual and proof rows', () => {
    expect(at(m, '1|2026-04|fee').flags).toEqual(['manual'])
    expect(at(m, '1|2026-05|fee').flags).toEqual(['proof'])
  })

  it('flags workbook apartments the system does not have, and never plans them', () => {
    const db = { ...syncDbFixture(), apartments: [1, 2, 3] }
    const d = at(diffs(db), '4|2026-12|fee')
    expect(d.unknownApartment).toBe(true)
    expect(canApply(d)).toBe(false)
  })

  it('compares the imported EV charge too', () => {
    const db = { ...syncDbFixture(), evCharges: [{ apartment: 3, month: '2026-01', amount: 90 }] }
    const d = at(diffs(db), '3|2026-01|ev')
    expect(d.status).toBe('changed')
    expect(planOps(d)).toEqual([{ op: 'ev_charge', apartment: 3, month: '2026-01-01', amount: 100 }])
  })

  it('leaves EV charges of charger apartments to the readings', () => {
    const d = at(diffs({ ...syncDbFixture(), chargers: [3] }), '3|2026-02|ev')
    expect(d.charge).toBeUndefined()
    expect(planOps(d)).toEqual([{ op: 'insert', kind: 'ev', apartment: 3, month: '2026-02-01', amount: 50 }])
  })
})

describe('planOps', () => {
  const m = diffs()
  it('inserts new cells and updates imported rows in place', () => {
    expect(planOps(at(m, '4|2026-12|fee'))).toEqual([{ op: 'insert', kind: 'fee', apartment: 4, month: '2026-12-01', amount: 300 }])
    expect(planOps(at(m, '1|2026-03|fee'))).toEqual([{ op: 'update', kind: 'fee', id: 'p03', apartment: 1, from: 250, amount: 300, override: false }])
    expect(planOps(at(m, '3|2026-02|ev'))).toEqual([
      { op: 'insert', kind: 'ev', apartment: 3, month: '2026-02-01', amount: 50 },
      { op: 'ev_charge', apartment: 3, month: '2026-02-01', amount: 50 },
    ])
  })

  it('updates a proof row in place and never deletes it', () => {
    expect(planOps(at(m, '1|2026-05|fee'))).toEqual([{ op: 'update', kind: 'fee', id: 'p05', apartment: 1, from: 280, amount: 300, override: false }])
    const proofOnly: Diff = { ...at(m, '1|2026-05|fee'), status: 'system', excel: null }
    expect(planOps(proofOnly)).toBeNull()
    expect(blockOf(proofOnly)).toBe('proofZero')
  })

  it('keeps manual rows unless overridden, and never touches standing orders', () => {
    const manual = at(m, '2|2026-04|fee')
    expect(planOps(manual)).toBeNull()
    expect(needsOverride(manual)).toBe(true)
    expect(planOps(manual, true)).toEqual([{ op: 'delete', kind: 'fee', id: 'p24', apartment: 2, from: 300, override: true }])
    const auto = at(m, '5|2026-01|fee')
    expect(planOps(auto, true)).toBeNull()
    expect(canApply(auto)).toBe(false)
  })

  it('adds the rest next to a manual row without changing it', () => {
    expect(planOps(at(m, '1|2026-04|fee'))).toEqual([{ op: 'insert', kind: 'fee', apartment: 1, month: '2026-04-01', amount: 100 }])
  })

  it('shrinks several imported rows from the smallest, deleting what reaches zero', () => {
    const d: Diff = { ...at(m, '2|2026-02|fee'), excel: 25000, rows: [
      { id: 'a', apartment: 2, month: '2026-02', paidMonth: '2026-02', amount: 20000, source: 'import', proof: false, special: false, ev: false },
      { id: 'b', apartment: 2, month: '2026-02', paidMonth: '2026-02', amount: 10000, source: 'import', proof: false, special: false, ev: false },
    ], db: 30000 }
    expect(planOps(d)).toEqual([{ op: 'update', kind: 'fee', id: 'b', apartment: 2, from: 100, amount: 50, override: false }])
    expect(planOps({ ...d, excel: 15000 })).toEqual([
      { op: 'delete', kind: 'fee', id: 'b', apartment: 2, from: 100, override: false },
      { op: 'update', kind: 'fee', id: 'a', apartment: 2, from: 200, amount: 150, override: false },
    ])
  })
})

describe('approval defaults and summary', () => {
  const db = syncDbFixture()
  const list = compare(cells, db)
  const choices = defaultChoices(list)

  it('applies new and imported changes, keeps manual, proof and system-only cells', () => {
    expect(choices['1|2026-06|fee']?.apply).toBe(true)
    expect(choices['1|2026-03|fee']?.apply).toBe(true)
    expect(choices['2|2026-02|fee']?.apply).toBe(true)
    expect(choices['1|2026-04|fee']?.apply).toBe(false)
    expect(choices['1|2026-05|fee']?.apply).toBe(false)
    expect(choices['2|2026-04|fee']?.apply).toBe(false)
    expect(choices['5|2026-01|fee']?.apply).toBe(false)
    expect(choices['1|2026-01|fee']).toBeUndefined()
  })

  it('summarizes counts, payments before and after, and the balance effect', () => {
    const s = summarize(list, choices, db)
    expect(s).toMatchObject({ updated: 2, removed: 0, identical: 6 })
    expect(s.added).toBe(list.filter((d) => d.status === 'new').length)
    const apt3 = s.apartments.find((a) => a.apartment === 3)
    expect(apt3).toEqual({ apartment: 3, before: 40000, after: 45000, charges: 5000, balance: 0 })
    const apt2 = s.apartments.find((a) => a.apartment === 2)
    expect(apt2).toMatchObject({ before: 90000, after: 130000, balance: 40000 })
  })

  it('shows everything identical when the same file runs again after applying', () => {
    const all = Object.fromEntries(list.map((d) => [d.key, { apply: canApply(d) && d.status !== 'system', override: needsOverride(d) }]))
    const after = applyOps(db, approvedOps(list, all))
    const again = compare(cells, after).filter((d) => d.status !== 'identical')
    expect(again.map((d) => d.key).sort()).toEqual(['2|2026-04|fee', '5|2026-01|fee'])
    expect(again.every((d) => d.status === 'system')).toBe(true)
  })
})

// ---------------------------------------------------------------- review fixes

/** One apartment with a standing order from January 2026, fee 300, and the given payments of March. */
function soDb(rows: Partial<DbPayment>[]): SyncDb {
  return {
    apartments: [7], chargers: [], evCharges: [], currentMonth: '2026-11',
    fees: [{ apartment: 7, month: '2026-03', amount: 300 }], standingOrders: [{ apartment: 7, from: '2026-01' }],
    payments: rows.map((r, i) => ({ id: `s${i}`, apartment: 7, month: '2026-03', paidMonth: '2026-03', amount: 0, source: 'import', proof: false, special: false, ev: false, ...r })),
  }
}
const cell = (amount: number) => [{ apartment: 7, month: '2026-03', kind: 'fee' as const, amount, levy: 0 }]

/** apply_excel_sync, then apply_standing_orders: the month's auto row becomes max(0, fee - fee-type payments). */
function applyWithStandingOrders(db: SyncDb, ops: Op[]): SyncDb {
  const next = applyOps(db, ops)
  const feeType = next.payments.filter((p) => (p.source === 'import' || p.source === 'manual') && !p.special && !p.ev).reduce((s, p) => s + p.amount, 0)
  const auto = Math.max(0, 300 - feeType)
  const rest = next.payments.filter((p) => p.source !== 'auto')
  return { ...next, payments: auto > 0 ? [...rest, { id: 'auto', apartment: 7, month: '2026-03', paidMonth: '2026-03', amount: auto, source: 'auto', proof: false, special: false, ev: false }] : rest }
}

describe('standing-order months', () => {
  it('aims the fee-type payments at the workbook amount and lets the auto row drop out (1.5 × fee)', () => {
    const db = soDb([{ amount: 150 }, { id: 'auto', amount: 150, source: 'auto' }])
    const d = compare(cell(45000), db)[0]
    if (!d) throw new Error('no diff')
    expect(d).toMatchObject({ status: 'changed', db: 30000, so: { fee: 30000 } })
    const ops = planOps(d, true)
    expect(ops).toEqual([{ op: 'update', kind: 'fee', id: 's0', apartment: 7, from: 150, amount: 450, override: false }])
    expect(totalAfter(d, ops ?? [])).toBe(45000)
    const after = applyWithStandingOrders(db, ops ?? [])
    expect(after.payments.some((p) => p.source === 'auto')).toBe(false)
    expect(compare(cell(45000), after)[0]?.status).toBe('identical')
  })

  it('shows no false change for a month the standing order paid (an import written with guardPayments)', () => {
    expect(compare(cell(30000), soDb([{ amount: 300, source: 'auto' }]))[0]?.status).toBe('identical')
    expect(compare(cell(30000), soDb([{ amount: 100 }, { amount: 200, source: 'auto' }]))[0]?.status).toBe('identical')
  })

  it('refuses a workbook amount below the fee: the standing order would fill it back', () => {
    const d = compare(cell(20000), soDb([{ amount: 300, source: 'auto' }]))[0]
    if (!d) throw new Error('no diff')
    expect(canApply(d)).toBe(false)
    expect(blockOf(d)).toBe('belowFee')
    expect(defaultChoices([d])[d.key]?.apply).toBe(false)
  })

  it('models the auto row in the summary', () => {
    const db = soDb([{ amount: 150 }, { id: 'auto', amount: 150, source: 'auto' }])
    const list = compare(cell(45000), db)
    const s = summarize(list, { [list[0]?.key ?? '']: { apply: true, override: false } }, db)
    expect(s.apartments[0]).toMatchObject({ before: 30000, after: 45000 })
  })
})

describe('staleness checks', () => {
  it('sends each approved cell with the total the preview saw', () => {
    const list = compare(cells, syncDbFixture())
    const checks = approvedChecks(list, defaultChoices(list))
    expect(checks).toContainEqual({ apartment: 1, month: '2026-03-01', kind: 'fee', total: 250 })
    expect(checks).toContainEqual({ apartment: 4, month: '2026-12-01', kind: 'fee', total: 0 })
    expect(checks.some((c) => c.apartment === 1 && c.month === '2026-05-01')).toBe(false)
  })
})

describe('shifted, special and charger rows', () => {
  const base = syncDbFixture()
  const special = (over: Partial<DbPayment>): DbPayment => ({ id: 'sp', apartment: 4, month: '2026-12', paidMonth: '2027-01', amount: 300, source: 'manual', proof: false, special: true, ev: false, ...over })

  it('flags a settlement for December paid the next January, and keeps it by default', () => {
    const d = at(diffs({ ...base, payments: [...base.payments, special({})] }), '4|2026-12|fee')
    expect(d.flags).toContain('shifted')
    expect(d.status).toBe('identical')
  })

  it('flags both months of a payment whose for_month differs from paid_on, defaulting to keep', () => {
    const m = diffs({ ...base, payments: [...base.payments, special({ apartment: 1, month: '2026-07', paidMonth: '2026-06', amount: 100 })] })
    expect(at(m, '1|2026-07|fee').flags).toContain('shifted')
    expect(at(m, '1|2026-06|fee').flags).toContain('shifted')
    const choices = defaultChoices([...m.values()])
    expect(choices['1|2026-06|fee']?.apply).toBe(false)
    expect(choices['1|2026-07|fee']?.apply).toBe(false)
  })

  it('never lets an override change a settlement or special payment', () => {
    const d = at(diffs({ ...base, payments: [...base.payments, special({ apartment: 2, month: '2026-03', paidMonth: '2026-03', amount: 500 })] }), '2|2026-03|fee')
    expect(planOps(d, true)).toBeNull()
    expect(blockOf(d)).toBe('protected')
  })

  it('keeps EV of a charger apartment by default', () => {
    const d = at(diffs({ ...base, chargers: [3] }), '3|2026-02|ev')
    expect(canApply(d)).toBe(true)
    expect(defaultChoices([d])[d.key]?.apply).toBe(false)
  })
})

describe('levy month', () => {
  it('reads the month from a trimmed header and lists levy columns without one', () => {
    const cols = income.columns.map((c) => (c.col === 11 ? { ...c, header: ' אוקטובר ' } : c))
    expect(defaultLevyMonths(cols, 2026)[11]).toBe('2026-10')
    const odd = income.columns.map((c) => (c.col === 11 ? { ...c, header: 'השתתפות עצמית' } : c))
    const levyOdd = defaultLevyMonths(odd, 2026)
    expect(levyOdd[11]).toBeNull()
    expect(missingLevyMonths(odd, levyOdd).map((c) => c.col)).toEqual([11])
    expect(missingLevyMonths(income.columns, levy)).toEqual([])
  })
})
