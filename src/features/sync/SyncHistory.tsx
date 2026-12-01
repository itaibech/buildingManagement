import { Button, Group, List, Modal, Paper, ScrollArea, Stack, Text, Title } from '@mantine/core'
import { useState } from 'react'
import { formatDate, formatILS, monthLabel } from '../../lib/format'
import { he } from '../../lib/he'
import { ListSkeleton } from '../../ui'
import { useSyncRuns, type SyncRun } from './api'
import type { Op } from './compare'

const ils = (n: number): string => formatILS(n)

function opLine(o: Op): string {
  if (o.op === 'insert') return he.sync.op.insert(o.apartment, monthLabel(o.month.slice(0, 7)), ils(o.amount))
  if (o.op === 'ev_charge') return he.sync.op.ev_charge(o.apartment, monthLabel(o.month.slice(0, 7)), ils(o.amount))
  const text = o.op === 'update' ? he.sync.op.update(o.apartment, ils(o.from), ils(o.amount)) : he.sync.op.delete(o.apartment, ils(o.from))
  return o.override ? text + he.sync.op.overridden : text
}

function RunDetails({ run, onClose }: { run: SyncRun | null; onClose: () => void }) {
  return (
    <Modal opened={run !== null} onClose={onClose} title={run ? he.sync.detailsFor(run.file_name) : ''} closeOnClickOutside={false}>
      {run && (
        <Stack gap="sm">
          <Text size="sm" className="bm-num">{he.sync.historyCounts(run.counts.inserted, run.counts.updated, run.counts.deleted, run.counts.ev_charges)}</Text>
          <ScrollArea.Autosize mah={400}>
            <List size="sm" spacing={4}>{run.operations.map((o, i) => <List.Item key={i}>{opLine(o)}</List.Item>)}</List>
          </ScrollArea.Autosize>
          <Button variant="default" onClick={onClose}>{he.sync.close}</Button>
        </Stack>
      )}
    </Modal>
  )
}

/** The last syncs: when, by whom, the counts, and the operation list of each. */
export function SyncHistory() {
  const runs = useSyncRuns()
  const [open, setOpen] = useState<SyncRun | null>(null)
  return (
    <Stack gap="sm" mt="xl" component="section" aria-label={he.sync.history}>
      <Title order={2} fz="h3">{he.sync.history}</Title>
      {runs.isLoading && <ListSkeleton />}
      {runs.data?.length === 0 && <Text c="dimmed">{he.sync.noHistory}</Text>}
      {runs.data?.map((r) => (
        <Paper key={r.id} withBorder radius={12} p="sm">
          <Group justify="space-between" wrap="nowrap" gap="xs">
            <Stack gap={0} style={{ minWidth: 0 }}>
              <Text fw={600} truncate>{r.file_name}</Text>
              <Text size="sm" c="stone.7" className="bm-num">{he.sync.historyLine(formatDate(r.created_at), r.created_by_name, r.year)}</Text>
              <Text size="sm" className="bm-num">{he.sync.historyCounts(r.counts.inserted, r.counts.updated, r.counts.deleted, r.counts.ev_charges)}</Text>
            </Stack>
            <Button variant="light" mih={44} onClick={() => setOpen(r)}>{he.sync.details}</Button>
          </Group>
        </Paper>
      ))}
      <RunDetails run={open} onClose={() => setOpen(null)} />
    </Stack>
  )
}
