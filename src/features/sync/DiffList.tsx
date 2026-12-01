import { Badge, Checkbox, Group, Paper, Stack, Text } from '@mantine/core'
import { formatILS, monthLabel } from '../../lib/format'
import { he } from '../../lib/he'
import { AptPlate } from '../../ui'
import { canApply, needsOverride, toShekels, type Choice, type Diff, type Status } from './compare'

const STATUS_COLOR: Record<Status, string> = { identical: 'stone', new: 'paid', changed: 'signal', system: 'enamel' }
const ils = (agorot: number): string => formatILS(toShekels(agorot))
const CHECK_STYLES = { body: { alignItems: 'center', minHeight: 44 } }

function Amounts({ d }: { d: Diff }) {
  const delta = (d.excel ?? 0) - d.db
  return (
    <>
      <Text size="sm" className="bm-num">
        {he.sync.excel(d.excel === null ? he.sync.empty : ils(d.excel))} · {he.sync.db(ils(d.db))}
        {d.status === 'changed' && delta !== 0 && ` · ${he.sync.diff(ils(delta))}`}
      </Text>
      {d.levy > 0 && <Text size="xs" c="stone.7" className="bm-num">{he.sync.levyIncluded(ils(d.levy))}</Text>}
      {d.charge && d.charge.db !== d.charge.excel && (
        <Text size="xs" c="stone.7" className="bm-num">{he.sync.charge(ils(d.charge.db), ils(d.charge.excel))}</Text>
      )}
    </>
  )
}

function Approve({ d, choice, onChoose, label }: { d: Diff; choice: Choice | undefined; onChoose: (c: Choice) => void; label: string }) {
  if (d.status === 'identical') return <Text fw={600}>{label}</Text>
  if (d.unknownApartment) return <><Text fw={600}>{label}</Text><Text size="sm" c="debt.7">{he.sync.unknownApartment}</Text></>
  if (!canApply(d)) return <><Text fw={600}>{label}</Text><Text size="sm" c="stone.7">{he.sync.cannotApply}</Text></>
  if (needsOverride(d)) {
    return (
      <Checkbox size="md" mih={44} styles={CHECK_STYLES} label={`${label} · ${he.sync.override}`} description={he.sync.overrideHint}
        checked={choice?.apply ?? false} onChange={(e) => onChoose({ apply: e.currentTarget.checked, override: e.currentTarget.checked })} />
    )
  }
  return (
    <Checkbox size="md" mih={44} styles={CHECK_STYLES} label={label} aria-label={he.sync.apply(label)}
      checked={choice?.apply ?? false} onChange={(e) => onChoose({ apply: e.currentTarget.checked, override: false })} />
  )
}

function DiffRow({ d, choice, onChoose }: { d: Diff; choice: Choice | undefined; onChoose: (c: Choice) => void }) {
  const label = he.sync.cell(monthLabel(d.month), he.sync.kind[d.kind])
  return (
    <Stack gap={4} py={6} data-status={d.status}>
      <Approve d={d} choice={choice} onChoose={onChoose} label={label} />
      <Group gap={6}>
        <Badge variant="light" color={STATUS_COLOR[d.status]} radius="sm">{he.sync.status[d.status]}</Badge>
        {d.flags.map((f) => <Badge key={f} variant="outline" color="signal" radius="sm">{he.sync.flags[f]}</Badge>)}
      </Group>
      <Amounts d={d} />
    </Stack>
  )
}

interface DiffListProps { diffs: Diff[]; choices: Record<string, Choice>; onChoose: (key: string, c: Choice) => void }

/** The differences grouped by apartment, a checkbox per difference. */
export function DiffList({ diffs, choices, onChoose }: DiffListProps) {
  const groups = new Map<number, Diff[]>()
  for (const d of diffs) groups.set(d.apartment, [...(groups.get(d.apartment) ?? []), d])
  return (
    <Stack gap="sm">
      {[...groups].map(([apt, list]) => (
        <Paper key={apt} withBorder radius={12} p="sm" component="section" aria-label={he.apartment(apt)}>
          <AptPlate number={apt} size="sm" />
          {list.map((d) => <DiffRow key={d.key} d={d} choice={choices[d.key]} onChoose={(c) => onChoose(d.key, c)} />)}
        </Paper>
      ))}
    </Stack>
  )
}
