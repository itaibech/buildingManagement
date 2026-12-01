import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchAll } from '../../lib/fetchAll'
import type { Json } from '../../lib/db.types'
import { he } from '../../lib/he'
import { supabase } from '../../lib/supabase'
import type { DbPayment, Op, SyncDb } from './compare'

type WithApartment = { apartments: { number: number } | null }
const numberOf = (r: WithApartment): number => r.apartments?.number ?? 0
const EV_PREFIX = he.import.evLabel

interface PaymentRow extends WithApartment {
  id: string; paid_on: string; for_month: string | null; amount: number; source: string; note: string
  proof_path: string | null; special_id: string | null; settlement_id: string | null
}

/** A payment in the month the ledger lands it in (for_month, else paid_on), with what makes it special. */
export function toDbPayment(r: PaymentRow): DbPayment {
  return {
    id: r.id, apartment: numberOf(r), month: (r.for_month ?? r.paid_on).slice(0, 7), amount: Number(r.amount), source: r.source,
    proof: Boolean(r.proof_path), special: Boolean(r.special_id || r.settlement_id),
    ev: r.source === 'ev-import' || r.note.startsWith(EV_PREFIX),
  }
}

async function yearPayments(year: number): Promise<DbPayment[]> {
  const y0 = `${year}-01-01`
  const y1 = `${year + 1}-01-01`
  const rows = await fetchAll((f, t) => supabase.from('payments')
    .select('id, paid_on, for_month, amount, source, note, proof_path, special_id, settlement_id, apartments(number)')
    .or(`and(paid_on.gte.${y0},paid_on.lt.${y1}),and(for_month.gte.${y0},for_month.lt.${y1})`).order('id').range(f, t))
  return rows.map(toDbPayment).filter((p) => p.month.startsWith(`${year}-`))
}

async function yearEvCharges(year: number): Promise<SyncDb['evCharges']> {
  const rows = await fetchAll((f, t) => supabase.from('charges').select('month, amount, apartments(number)')
    .eq('kind', 'extra').eq('label', EV_PREFIX).eq('source', 'import')
    .gte('month', `${year}-01-01`).lt('month', `${year + 1}-01-01`).order('id').range(f, t))
  return rows.map((r) => ({ apartment: numberOf(r), month: r.month.slice(0, 7), amount: Number(r.amount) }))
}

/** The system's side of a year: apartments, charger apartments, the year's payments and imported EV charges. */
export function useSyncDb(year: number, enabled: boolean) {
  return useQuery({
    queryKey: ['excel-sync-db', year],
    enabled,
    queryFn: async (): Promise<SyncDb> => {
      const [apts, chargers, payments, evCharges] = await Promise.all([
        fetchAll((f, t) => supabase.from('apartments').select('number').order('id').range(f, t)),
        fetchAll((f, t) => supabase.from('ev_chargers').select('apartments(number)').order('id').range(f, t)),
        yearPayments(year),
        yearEvCharges(year),
      ])
      return { apartments: apts.map((a) => a.number), chargers: chargers.map(numberOf), payments, evCharges }
    },
  })
}

export type SyncCounts = { inserted: number; updated: number; deleted: number; ev_charges: number }
const num = (v: unknown): number => (typeof v === 'number' ? v : 0)

function toCounts(data: unknown): SyncCounts {
  const get = (k: string): number => (typeof data === 'object' && data !== null ? num(Reflect.get(data, k)) : 0)
  return { inserted: get('inserted'), updated: get('updated'), deleted: get('deleted'), ev_charges: get('ev_charges') }
}

/** rpc('apply_excel_sync'): the approved operations in one transaction, plus the audit row. */
export function useApplySync() {
  const client = useQueryClient()
  return useMutation({
    mutationFn: async (v: { year: number; fileName: string; ops: Op[] }): Promise<SyncCounts> => {
      const ops: Json = v.ops.map((o) => ({ ...o }))
      const { data, error } = await supabase.rpc('apply_excel_sync', { p_year: v.year, p_file_name: v.fileName.slice(0, 200), p_ops: ops })
      if (error) throw new Error(error.message)
      return toCounts(data)
    },
    onSettled: () => client.invalidateQueries(),
  })
}

export interface SyncRun {
  id: string; created_at: string; created_by_name: string; file_name: string; year: number
  counts: SyncCounts; operations: Op[]
}

const isOp = (v: unknown): v is Op => typeof v === 'object' && v !== null && typeof Reflect.get(v, 'op') === 'string'

/** The last syncs, newest first (admins only by RLS). */
export function useSyncRuns() {
  return useQuery({
    queryKey: ['excel-sync-runs'],
    queryFn: async (): Promise<SyncRun[]> => {
      const { data, error } = await supabase.from('sync_runs')
        .select('id, created_at, created_by_name, file_name, year, counts, operations').order('created_at', { ascending: false }).limit(20)
      if (error) throw new Error(error.message)
      return (data ?? []).map((r) => ({ ...r, counts: toCounts(r.counts), operations: Array.isArray(r.operations) ? r.operations.filter(isOp) : [] }))
    },
  })
}
