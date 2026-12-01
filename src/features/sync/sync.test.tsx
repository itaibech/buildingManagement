// @vitest-environment jsdom
import { MantineProvider } from '@mantine/core'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as XLSX from 'xlsx'
import { formatILS, monthLabel } from '../../lib/format'
import { he } from '../../lib/he'
import { theme } from '../../ui/theme'
import { SHEETS } from '../import/readWorkbook'
import type { Op } from './plan'
import { syncDbFixture, syncIncomeFixture } from './fixture'
import SyncPage from './SyncPage'

const db = vi.hoisted(() => ({ rpcCalls: [] as { fn: string; args: unknown }[], tables: {} as Record<string, unknown[]>, fail: '' as '' | 'stale' | 'other' }))
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }))

vi.mock('../../lib/supabase', () => {
  const chain = (table: string): Record<string, unknown> => {
    const c: Record<string, unknown> = {}
    for (const op of ['select', 'order', 'eq', 'gte', 'lt', 'or', 'range', 'limit']) c[op] = () => c
    c.then = (resolve: (v: unknown) => unknown) => Promise.resolve({ data: db.tables[table] ?? [], error: null }).then(resolve)
    return c
  }
  return {
    supabase: {
      from: (table: string) => chain(table),
      rpc: (fn: string, args: unknown) => {
        db.rpcCalls.push({ fn, args })
        if (db.fail === 'stale') return Promise.resolve({ data: null, error: { code: '40001', message: 'excel sync: stale' } })
        if (db.fail === 'other') return Promise.resolve({ data: null, error: { code: '22023', message: 'excel sync: bad' } })
        return Promise.resolve({ data: { inserted: 9, updated: 2, deleted: 0, ev_charges: 1, run_id: 'r1' }, error: null })
      },
    },
  }
})
vi.mock('../../ui', async (orig) => ({ ...(await orig<typeof import('../../ui')>()), notifySuccess: toast.success, notifyError: toast.error }))

function file(): File {
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(syncIncomeFixture), SHEETS.income)
  const out: ArrayBuffer = XLSX.write(wb, { type: 'array', bookType: 'xlsx' })
  return new File([out], 'נובמבר.xlsx', { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
}

/** The fixture's system side as PostgREST rows. */
function paymentRows(): unknown[] {
  return syncDbFixture().payments.map((p) => ({
    id: p.id, paid_on: `${p.month}-01`, for_month: null, amount: p.amount, source: p.source,
    note: p.ev ? he.import.evNote : '', proof_path: p.proof ? `${p.id}/x.pdf` : null, special_id: null, settlement_id: null,
    apartments: { number: p.apartment },
  }))
}

function renderPage() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <MantineProvider theme={theme}>
        <MemoryRouter><SyncPage /></MemoryRouter>
      </MantineProvider>
    </QueryClientProvider>,
  )
}

async function upload(): Promise<void> {
  const input = document.querySelector('input[type="file"]')
  if (!(input instanceof HTMLInputElement)) throw new Error('no file input')
  fireEvent.change(input, { target: { files: [file()] } })
  await screen.findByText(he.sync.applyAll, {}, { timeout: 4000 })
}

const label = (month: string, kind: 'fee' | 'ev'): string => he.sync.apply(he.sync.cell(monthLabel(month), he.sync.kind[kind]))
const box = (month: string, kind: 'fee' | 'ev', apt: number): HTMLInputElement => {
  const section = screen.getByRole('region', { name: he.apartment(apt) })
  const el = within(section).getByRole('checkbox', { name: label(month, kind) })
  if (!(el instanceof HTMLInputElement)) throw new Error('not a checkbox')
  return el
}

beforeEach(() => {
  db.rpcCalls = []
  db.fail = ''
  db.tables = {
    apartments: [1, 2, 3, 4, 5].map((number) => ({ number })),
    ev_chargers: [],
    payments: paymentRows(),
    charges: [{ month: '2026-01-01', amount: 100, apartments: { number: 3 } }],
    sync_runs: [{ id: 'r0', created_at: '2026-11-02T08:00:00Z', created_by_name: 'מנהלת', file_name: 'אוקטובר.xlsx', year: 2026,
      counts: { inserted: 3, updated: 1, deleted: 0, ev_charges: 0 },
      operations: [{ op: 'insert', kind: 'fee', apartment: 1, month: '2026-10-01', amount: 300 }] }],
  }
  toast.success.mockClear()
  toast.error.mockClear()
})

describe('SyncPage', () => {
  it('compares the file, hides identical cells and sets the approval defaults', async () => {
    renderPage()
    await upload()
    expect(document.querySelector('[data-count="identical"]')?.textContent).toBe('6')
    expect(document.querySelector('[data-status="identical"]')).toBeNull()
    expect(box('2026-06', 'fee', 1).checked).toBe(true)
    expect(box('2026-03', 'fee', 1).checked).toBe(true)
    expect(box('2026-04', 'fee', 1).checked).toBe(false)
    expect(box('2026-05', 'fee', 1).checked).toBe(false)
    expect(box('2026-02', 'ev', 3).checked).toBe(true)
    expect(screen.getByText(he.sync.block.auto)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: he.sync.showIdentical(6) }))
    expect(document.querySelectorAll('[data-status="identical"]')).toHaveLength(6)
  })

  it('applies only the checked differences, in one call, and shows the result', async () => {
    renderPage()
    await upload()
    fireEvent.click(box('2026-03', 'fee', 1))
    fireEvent.click(box('2026-05', 'fee', 1))
    fireEvent.click(screen.getByRole('button', { name: he.sync.applyAll }))
    await screen.findByText(he.sync.doneTitle)
    expect(db.rpcCalls).toHaveLength(1)
    const args = db.rpcCalls[0]?.args as { p_year: number; p_file_name: string; p_ops: Op[] }
    expect(db.rpcCalls[0]?.fn).toBe('apply_excel_sync')
    expect(args.p_year).toBe(2026)
    expect(args.p_file_name).toBe('נובמבר.xlsx')
    expect(args.p_ops).toContainEqual({ op: 'update', kind: 'fee', id: 'p05', apartment: 1, from: 280, amount: 300, override: false })
    expect(args.p_ops.some((o) => o.op === 'update' && o.id === 'p03')).toBe(false)
    expect(args.p_ops).toContainEqual({ op: 'ev_charge', apartment: 3, month: '2026-02-01', amount: 50 })
    expect(args.p_ops.some((o) => o.op === 'delete')).toBe(false)
    expect(toast.success).toHaveBeenCalledWith(he.sync.applied)
  })

  it('needs an explicit override to remove a manual payment', async () => {
    renderPage()
    await upload()
    const section = screen.getByRole('region', { name: he.apartment(2) })
    const override = within(section).getByRole('checkbox', { name: new RegExp(he.sync.override) })
    expect((override as HTMLInputElement).checked).toBe(false)
    fireEvent.click(override)
    fireEvent.click(screen.getByRole('button', { name: he.sync.applyAll }))
    await screen.findByText(he.sync.doneTitle)
    const args = db.rpcCalls[0]?.args as { p_ops: Op[] }
    expect(args.p_ops).toContainEqual({ op: 'delete', kind: 'fee', id: 'p24', apartment: 2, from: 300, override: true })
  })

  it('keeps the preview when the server refuses, and says nothing changed', async () => {
    db.fail = 'other'
    renderPage()
    await upload()
    fireEvent.click(screen.getByRole('button', { name: he.sync.applyAll }))
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(he.sync.failed))
    expect(screen.getByRole('button', { name: he.sync.applyAll })).toBeTruthy()
  })

  it('says the data changed when the server finds a stale cell, keeping the preview', async () => {
    db.fail = 'stale'
    renderPage()
    await upload()
    fireEvent.click(screen.getByRole('button', { name: he.sync.applyAll }))
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith(he.sync.stale))
    expect(screen.getByText(he.sync.stale)).toBeTruthy()
    const args = db.rpcCalls[0]?.args as { p_checks: { apartment: number; month: string; kind: string; total: number }[] }
    expect(args.p_checks).toContainEqual({ apartment: 1, month: '2026-03-01', kind: 'fee', total: 250 })
  })

  it('sends a retry of the same operations with the same run key', async () => {
    db.fail = 'other'
    renderPage()
    await upload()
    fireEvent.click(screen.getByRole('button', { name: he.sync.applyAll }))
    await waitFor(() => expect(db.rpcCalls).toHaveLength(1))
    await waitFor(() => expect(toast.error).toHaveBeenCalled())
    db.fail = ''
    fireEvent.click(screen.getByRole('button', { name: he.sync.applyAll }))
    await screen.findByText(he.sync.doneTitle)
    const keys = db.rpcCalls.map((c) => (c.args as { p_run_key: string }).p_run_key)
    expect(keys[0]).toMatch(/^[0-9a-f-]{36}$/)
    expect(keys[1]).toBe(keys[0])
  })

  it('resets the choices only on an explicit refresh', async () => {
    renderPage()
    await upload()
    fireEvent.click(box('2026-03', 'fee', 1))
    expect(box('2026-03', 'fee', 1).checked).toBe(false)
    fireEvent.click(screen.getByRole('button', { name: he.sync.refresh }))
    await waitFor(() => expect(box('2026-03', 'fee', 1).checked).toBe(true))
  })

  it('lists the last syncs with their details', async () => {
    renderPage()
    await screen.findByText('אוקטובר.xlsx')
    fireEvent.click(screen.getByRole('button', { name: he.sync.details }))
    const want = he.sync.op.insert(1, monthLabel('2026-10'), formatILS(300))
    await waitFor(() => expect(document.querySelector('li')?.textContent).toBe(want))
  })
})
