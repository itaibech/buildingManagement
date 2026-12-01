import { Button, SimpleGrid, Stack, Text, Title, Paper } from '@mantine/core'
import { useEffect, useState } from 'react'
import { he } from '../../lib/he'
import { notifyError, notifySuccess, PageHeader } from '../../ui'
import { ImportError } from '../import/parseWorkbook'
import { UploadStep } from '../import/PreviewStep'
import { readWorkbook } from '../import/readWorkbook'
import { WizardSteps } from '../import/WizardSteps'
import { StaleSyncError, useApplySync, type SyncCounts } from './api'
import { ReviewStep } from './ReviewStep'
import { SyncHistory } from './SyncHistory'
import { useSyncFlow, type SyncFlow } from './useSyncFlow'

const STEPS = ['upload', 'review', 'done'] as const
const DONE_KEYS = ['inserted', 'updated', 'deleted', 'ev_charges'] as const

function useUpload(flow: SyncFlow, next: () => void) {
  const [state, setState] = useState({ fileName: '', busy: false, error: '' })
  const onFile = async (file: File): Promise<void> => {
    setState({ fileName: file.name, busy: true, error: '' })
    try {
      flow.load(await readWorkbook(await file.arrayBuffer()), file.name)
      setState({ fileName: file.name, busy: false, error: '' })
      next()
    } catch (e) {
      setState({ fileName: '', busy: false, error: e instanceof ImportError ? e.message : he.import.errors.unreadable })
    }
  }
  return { ...state, onFile: (f: File) => void onFile(f) }
}

function DoneStep({ counts, onAgain }: { counts: SyncCounts; onAgain: () => void }) {
  return (
    <Stack gap="md">
      <Title order={2}>{he.sync.doneTitle}</Title>
      <Text>{he.sync.doneBody}</Text>
      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="sm">
        {DONE_KEYS.map((k) => (
          <Paper key={k} withBorder radius={12} p="sm">
            <Text size="sm" c="dimmed">{he.sync.doneCounts[k]}</Text>
            <Text ff="heading" fz="h3" className="bm-num">{counts[k]}</Text>
          </Paper>
        ))}
      </SimpleGrid>
      <Button variant="default" fullWidth onClick={onAgain}>{he.sync.again}</Button>
    </Stack>
  )
}

/** "סנכרון חודשי מאקסל" (/import/sync, admins): upload → compare and approve → done, with the last syncs below. */
export default function SyncPage() {
  const flow = useSyncFlow()
  const [active, setActive] = useState(0)
  const [counts, setCounts] = useState<SyncCounts>({ inserted: 0, updated: 0, deleted: 0, ev_charges: 0 })
  const apply = useApplySync()
  const upload = useUpload(flow, () => setActive(1))
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [active])
  const onApply = (): void => {
    const input = flow.submission()
    if (!input) return
    apply.mutate(input, {
      onSuccess: (c) => { setCounts(c); notifySuccess(he.sync.applied); setActive(2) },
      onError: (e) => notifyError(e instanceof StaleSyncError ? he.sync.stale : he.sync.failed),
    })
  }
  const error = !apply.isError ? '' : apply.error instanceof StaleSyncError ? he.sync.stale : he.sync.failed
  const again = (): void => { apply.reset(); flow.reset(); setActive(0) }
  const bodies = {
    upload: <UploadStep {...upload} intro={he.sync.intro} hint={he.sync.fileHint} />,
    review: <ReviewStep flow={flow} onApply={onApply} pending={apply.isPending} error={error} />,
    done: <DoneStep counts={counts} onAgain={again} />,
  }
  return (
    <>
      <PageHeader title={he.nav.sync} subtitle={he.sync.subtitle} />
      <WizardSteps steps={STEPS} labels={he.sync.steps} bodies={bodies} active={active} onStep={setActive} />
      {active !== 1 && <SyncHistory />}
    </>
  )
}
