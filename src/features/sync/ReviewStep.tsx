import { Alert, Button, Group, NumberInput, Paper, Select, SimpleGrid, Stack, Text, Title } from '@mantine/core'
import { useState } from 'react'
import { formatILS, HEBREW_MONTHS } from '../../lib/format'
import { he } from '../../lib/he'
import { AptPlate, ListSkeleton } from '../../ui'
import { Warnings } from '../import/PreviewStep'
import { toShekels, type Status } from './compare'
import type { SyncSummary } from './plan'
import { DiffList } from './DiffList'
import type { SyncFlow } from './useSyncFlow'

const ils = (agorot: number): string => formatILS(toShekels(agorot))
const COUNTED: Status[] = ['new', 'changed', 'system', 'identical']

function Settings({ flow }: { flow: SyncFlow }) {
  const levyCols = flow.read?.income.columns.filter((c) => c.proposal.kind === 'levy') ?? []
  const months = HEBREW_MONTHS.map((m, i) => ({ value: `${flow.year}-${String(i + 1).padStart(2, '0')}`, label: m }))
  return (
    <SimpleGrid cols={{ base: 1, sm: 2 }}>
      <NumberInput label={he.sync.year} description={he.sync.yearHint} value={flow.year} min={2000} max={2100}
        allowDecimal={false} hideControls inputMode="numeric" dir="ltr" onChange={(v) => flow.setYear(Number(v) || 0)} />
      {levyCols.map((c) => (
        <Select key={c.col} label={he.sync.levyMonth(c.header)} data={months} placeholder={he.import.pickMonth}
          value={flow.levy[c.col]?.replace(/^\d{4}/, String(flow.year)) ?? null} allowDeselect={false}
          error={flow.levy[c.col] ? undefined : he.sync.levyMissing}
          onChange={(v) => flow.setLevy({ ...flow.levy, [c.col]: v || null })} />
      ))}
    </SimpleGrid>
  )
}

function Counts({ flow }: { flow: SyncFlow }) {
  return (
    <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="sm">
      {COUNTED.map((s) => (
        <Paper key={s} withBorder radius={12} p="sm">
          <Text size="sm" c="dimmed">{he.sync.counts[s]}</Text>
          <Text ff="heading" fz="h3" className="bm-num" data-count={s}>{flow.diffs.filter((d) => d.status === s).length}</Text>
        </Paper>
      ))}
    </SimpleGrid>
  )
}

function balanceText(balance: number): string {
  if (balance > 0) return he.sync.balanceDown(ils(balance))
  if (balance < 0) return he.sync.balanceUp(ils(-balance))
  return he.sync.balanceSame
}

export function Summary({ summary }: { summary: SyncSummary }) {
  return (
    <Paper withBorder radius={12} p="sm">
      <Title order={3} fz="h4">{he.sync.summaryTitle}</Title>
      <Text fw={600} className="bm-num" mt={4}>{he.sync.summaryCounts(summary.added, summary.updated, summary.removed)}</Text>
      <Stack gap={6} mt="xs">
        {summary.apartments.map((a) => (
          <Group key={a.apartment} gap="xs" wrap="nowrap" align="flex-start">
            <AptPlate number={a.apartment} size="sm" />
            <Stack gap={0}>
              <Text size="sm" className="bm-num">{he.sync.beforeAfter(ils(a.before), ils(a.after))}</Text>
              <Text size="sm" c="stone.7" className="bm-num">{balanceText(a.balance)}</Text>
            </Stack>
          </Group>
        ))}
      </Stack>
    </Paper>
  )
}

interface ReviewProps { flow: SyncFlow; onApply: () => void; pending: boolean; error: string }

export function ReviewStep({ flow, onApply, pending, error }: ReviewProps) {
  const [showSame, setShowSame] = useState(false)
  const same = flow.diffs.filter((d) => d.status === 'identical').length
  const visible = flow.diffs.filter((d) => showSame || d.status !== 'identical')
  if (!flow.read) return null
  return (
    <Stack gap="md">
      <Settings flow={flow} />
      <Group justify="flex-end">
        <Button variant="subtle" onClick={flow.refresh} loading={flow.db.isFetching}>{he.sync.refresh}</Button>
      </Group>
      {flow.db.isError && <Alert color="debt">{he.sync.loadFailed}</Alert>}
      {flow.db.isLoading ? <ListSkeleton /> : <>
        <Counts flow={flow} />
        {same > 0 && <Button variant="subtle" onClick={() => setShowSame(!showSame)}>{showSame ? he.sync.hideIdentical : he.sync.showIdentical(same)}</Button>}
        {visible.length === 0 ? <Alert color="paid">{he.sync.noDiffs}</Alert>
          : <DiffList diffs={visible} choices={flow.choices} onChoose={flow.choose} />}
        {flow.summary && <Summary summary={flow.summary} />}
        <Warnings items={flow.read.warnings} />
        {error && <Alert color="debt">{error}</Alert>}
        {flow.missingLevy.length > 0 && <Alert color="signal">{he.sync.levyMissing}</Alert>}
        {flow.summary?.ops === 0 && <Text size="sm" c="dimmed">{he.sync.nothingSelected}</Text>}
        <Button size="md" onClick={onApply} loading={pending} disabled={!flow.summary || flow.summary.ops === 0 || flow.missingLevy.length > 0}>{he.sync.applyAll}</Button>
      </>}
    </Stack>
  )
}
