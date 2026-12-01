import { describe, expect, it } from 'vitest'
import { parseIncomeSheet } from '../import/parseWorkbook'
import {
  approvedOps, canApply, compare, defaultChoices, defaultLevyMonths, excelCells, needsOverride, planOps, summarize,
  type DbPayment, type Diff, type Op, type SyncDb,
} from './compare'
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
    if (o.op === 'insert') payments.push({ id: `n${i}`, apartment: o.apartment, month: o.month.slice(0, 7), amount: o.amount, source: 'import', proof: false, special: false, ev: o.kind === 'ev' })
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
    expect(planOps(at(m, '1|2026-03|fee'))).toEqual([{ op: 'update', id: 'p03', apartment: 1, from: 250, amount: 300, override: false }])
    expect(planOps(at(m, '3|2026-02|ev'))).toEqual([
      { op: 'insert', kind: 'ev', apartment: 3, month: '2026-02-01', amount: 50 },
      { op: 'ev_charge', apartment: 3, month: '2026-02-01', amount: 50 },
    ])
  })

  it('updates a proof row in place and never deletes it', () => {
    expect(planOps(at(m, '1|2026-05|fee'))).toEqual([{ op: 'update', id: 'p05', apartment: 1, from: 280, amount: 300, override: false }])
    const proofOnly: Diff = { ...at(m, '1|2026-05|fee'), status: 'system', excel: null }
    expect(planOps(proofOnly)).toEqual([{ op: 'update', id: 'p05', apartment: 1, from: 280, amount: 0, override: false }])
  })

  it('keeps manual rows unless overridden, and never touches standing orders', () => {
    const manual = at(m, '2|2026-04|fee')
    expect(planOps(manual)).toBeNull()
    expect(needsOverride(manual)).toBe(true)
    expect(planOps(manual, true)).toEqual([{ op: 'delete', id: 'p24', apartment: 2, from: 300, override: true }])
    const auto = at(m, '5|2026-01|fee')
    expect(planOps(auto, true)).toBeNull()
    expect(canApply(auto)).toBe(false)
  })

  it('adds the rest next to a manual row without changing it', () => {
    expect(planOps(at(m, '1|2026-04|fee'))).toEqual([{ op: 'insert', kind: 'fee', apartment: 1, month: '2026-04-01', amount: 100 }])
  })

  it('shrinks several imported rows from the smallest, deleting what reaches zero', () => {
    const d: Diff = { ...at(m, '2|2026-02|fee'), excel: 25000, rows: [
      { id: 'a', apartment: 2, month: '2026-02', amount: 20000, source: 'import', proof: false, special: false, ev: false },
      { id: 'b', apartment: 2, month: '2026-02', amount: 10000, source: 'import', proof: false, special: false, ev: false },
    ], db: 30000 }
    expect(planOps(d)).toEqual([{ op: 'update', id: 'b', apartment: 2, from: 100, amount: 50, override: false }])
    expect(planOps({ ...d, excel: 15000 })).toEqual([
      { op: 'delete', id: 'b', apartment: 2, from: 100, override: false },
      { op: 'update', id: 'a', apartment: 2, from: 200, amount: 150, override: false },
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
