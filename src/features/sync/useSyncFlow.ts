import { useMemo, useRef, useState } from 'react'
import { yearValid } from '../import/buildImport'
import type { IncomeSheet } from '../import/parseWorkbook'
import type { ReadResult } from '../import/readWorkbook'
import { useSyncDb, type ApplyInput } from './api'
import { compare, defaultLevyMonths, excelCells, missingLevyMonths, type Diff } from './compare'
import { approvedChecks, approvedOps, defaultChoices, summarize, type Choice } from './plan'

interface Loaded { income: IncomeSheet; fileName: string; warnings: string[] }

/** One key per distinct submission: a retry or a second click of the same operations reuses it (the server dedupes). */
function useRunKey() {
  const last = useRef<{ signature: string; key: string } | null>(null)
  return (signature: string): string => {
    if (last.current?.signature !== signature) last.current = { signature, key: crypto.randomUUID() }
    return last.current.key
  }
}

/** The sync wizard's state: the parsed file, the year and levy months, the comparison and the admin's choices. */
export function useSyncFlow() {
  const [read, setRead] = useState<Loaded | null>(null)
  const [year, setYear] = useState(() => new Date().getFullYear())
  const [levy, setLevy] = useState<Record<number, string | null>>({})
  const [round, setRound] = useState(0)
  const db = useSyncDb(year, read !== null && yearValid(year))
  const diffs = useMemo((): Diff[] => (read && db.data
    ? compare(excelCells(read.income, read.income.columns, year, levy), db.data) : []), [read, db.data, year, levy])
  // Choices belong to one comparison: a new year, levy month or an explicit refresh starts again from the defaults.
  const basis = `${year}|${JSON.stringify(levy)}|${round}`
  const [picked, setPicked] = useState<{ basis: string; map: Record<string, Choice> }>({ basis: '', map: {} })
  const choices = useMemo(() => ({ ...defaultChoices(diffs), ...(picked.basis === basis ? picked.map : {}) }), [picked, basis, diffs])
  const choose = (key: string, c: Choice): void => setPicked({ basis, map: { ...(picked.basis === basis ? picked.map : {}), [key]: c } })
  const load = (r: ReadResult, fileName: string): void => {
    const income = r.parsed.income
    setRead({ income, fileName, warnings: r.warnings })
    setYear(income.year)
    setLevy(defaultLevyMonths(income.columns, income.year))
  }
  const summary = useMemo(() => (db.data ? summarize(diffs, choices, db.data) : null), [diffs, choices, db.data])
  const missingLevy = read ? missingLevyMonths(read.income.columns, levy) : []
  const runKey = useRunKey()
  const submission = (): ApplyInput | null => {
    const ops = approvedOps(diffs, choices)
    if (!read || ops.length === 0 || missingLevy.length > 0) return null
    const checks = approvedChecks(diffs, choices)
    return { runKey: runKey(JSON.stringify([year, checks, ops])), year, fileName: read.fileName, checks, ops }
  }
  const refresh = (): void => { setRound((n) => n + 1); void db.refetch() }
  return { read, year, setYear, levy, setLevy, db, diffs, choices, choose, load, summary, missingLevy, submission, refresh, reset: () => setRead(null) }
}

export type SyncFlow = ReturnType<typeof useSyncFlow>
