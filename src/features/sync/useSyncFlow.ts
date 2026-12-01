import { useMemo, useState } from 'react'
import { yearValid } from '../import/buildImport'
import type { IncomeSheet } from '../import/parseWorkbook'
import type { ReadResult } from '../import/readWorkbook'
import { useSyncDb } from './api'
import { approvedOps, compare, defaultChoices, defaultLevyMonths, excelCells, summarize, type Choice, type Diff } from './compare'

interface Loaded { income: IncomeSheet; fileName: string; warnings: string[] }

/** The sync wizard's state: the parsed file, the year and levy months, the comparison and the admin's choices. */
export function useSyncFlow() {
  const [read, setRead] = useState<Loaded | null>(null)
  const [year, setYear] = useState(() => new Date().getFullYear())
  const [levy, setLevy] = useState<Record<number, string | null>>({})
  const db = useSyncDb(year, read !== null && yearValid(year))
  const diffs = useMemo((): Diff[] => (read && db.data
    ? compare(excelCells(read.income, read.income.columns, year, levy), db.data) : []), [read, db.data, year, levy])
  // Choices belong to one comparison: a new year, levy month or reload starts again from the defaults.
  const basis = `${year}|${JSON.stringify(levy)}|${db.dataUpdatedAt}`
  const [picked, setPicked] = useState<{ basis: string; map: Record<string, Choice> }>({ basis: '', map: {} })
  const choices = useMemo(() => (picked.basis === basis ? picked.map : defaultChoices(diffs)), [picked, basis, diffs])
  const choose = (key: string, c: Choice): void => setPicked({ basis, map: { ...choices, [key]: c } })
  const load = (r: ReadResult, fileName: string): void => {
    const income = r.parsed.income
    setRead({ income, fileName, warnings: r.warnings })
    setYear(income.year)
    setLevy(defaultLevyMonths(income.columns, income.year))
  }
  const summary = useMemo(() => (db.data ? summarize(diffs, choices, db.data) : null), [diffs, choices, db.data])
  return {
    read, year, setYear, levy, setLevy, db, diffs, choices, choose, load, summary,
    ops: () => approvedOps(diffs, choices),
    reset: () => setRead(null),
  }
}

export type SyncFlow = ReturnType<typeof useSyncFlow>
