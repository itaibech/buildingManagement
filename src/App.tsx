import { Box } from '@mantine/core'
import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import { AuthProvider, useAuth } from './auth/AuthProvider'
import { RequireAdmin, RequireApproved, RequirePermission } from './auth/Guard'
import { FINANCE_NEED } from './layout/nav'
import { whenIdle } from './lib/schedule'
import LoginPage from './auth/LoginPage'
import ResetPasswordPage from './auth/ResetPasswordPage'
import Shell from './layout/Shell'
import { ListSkeleton } from './ui'

// The tab bar's pages: the likeliest next routes, fetched once the signed-in app is idle (HashRouter has no
// document navigations, so speculation rules don't apply; warming the lazy chunks is the equivalent).
const TAB_PAGES = {
  more: () => import('./features/more/MorePage'),
  announcements: () => import('./features/announcements/AnnouncementsPage'),
  tickets: () => import('./features/tickets/TicketsPage'),
  finance: () => import('./features/finance/FinancePage'),
}
const HomePage = lazy(() => import('./features/home/HomePage'))
const MorePage = lazy(TAB_PAGES.more)
const AnnouncementsPage = lazy(TAB_PAGES.announcements)
const TicketsPage = lazy(TAB_PAGES.tickets)
const TicketPage = lazy(() => import('./features/tickets/TicketPage'))
const FinancePage = lazy(TAB_PAGES.finance)
const AnnualReportPage = lazy(() => import('./features/finance/AnnualReportPage'))
const DirectoryPage = lazy(() => import('./features/tenants/DirectoryPage'))
const MaintenancePage = lazy(() => import('./features/maintenance/MaintenancePage'))
const ApartmentsPage = lazy(() => import('./features/tenants/ApartmentsPage'))
const ApartmentPage = lazy(() => import('./features/tenants/ApartmentPage'))
const UsersPage = lazy(() => import('./features/tenants/UsersPage'))
const ImportPage = lazy(() => import('./features/import/ImportPage'))
const SyncPage = lazy(() => import('./features/sync/SyncPage'))
const EvPage = lazy(() => import('./features/ev/EvPage'))
const ChargerPage = lazy(() => import('./features/ev/ChargerPage'))
const EvImportPage = lazy(() => import('./features/ev/EvImportPage'))
const SettingsPage = lazy(() => import('./features/settings/SettingsPage'))
const PermissionsPage = lazy(() => import('./features/permissions/PermissionsPage'))
const MeetingsPage = lazy(() => import('./features/meetings/MeetingsPage'))
const MeetingPage = lazy(() => import('./features/meetings/MeetingPage'))
const CommitteeMessagesPage = lazy(() => import('./features/committee/CommitteeMessagesPage'))
const ProjectsPage = lazy(() => import('./features/projects/ProjectsPage'))
const ProjectPage = lazy(() => import('./features/projects/ProjectPage'))
const PollsPage = lazy(() => import('./features/polls/PollsPage'))
const PollPage = lazy(() => import('./features/polls/PollPage'))
const SuppliersPage = lazy(() => import('./features/suppliers/SuppliersPage'))
const CalendarPage = lazy(() => import('./features/calendar/CalendarPage'))
const DocumentsPage = lazy(() => import('./features/documents/DocumentsPage'))
const DebtLetterPage = lazy(() => import('./features/followup/DebtLetterPage'))
const CommunityPage = lazy(() => import('./features/community/CommunityPage'))
const PostPage = lazy(() => import('./features/community/PostPage'))

// Pages load inside Shell's own Suspense (the chrome stays put); this only covers routes outside the shell.
const fallback = (
  <Box p="md" pt="xl" maw={1100} mx="auto">
    <ListSkeleton rows={4} />
  </Box>
)

/** A password-reset or invite link signs the user in: send them to choose a (new) password. */
function RecoveryRedirect() {
  const { recovery, invited } = useAuth()
  const { pathname } = useLocation()
  return (recovery || invited) && pathname !== '/reset-password' ? <Navigate to="/reset-password" replace /> : null
}

function PrefetchTabPages() {
  const { session } = useAuth()
  const signedIn = session !== null
  useEffect(() => (signedIn ? whenIdle(() => Object.values(TAB_PAGES).forEach((load) => void load())) : undefined), [signedIn])
  return null
}

export default function App() {
  return (
    <AuthProvider>
      <RecoveryRedirect />
      <PrefetchTabPages />
      <Suspense fallback={fallback}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route element={<RequireApproved />}>
            <Route element={<Shell />}>
              <Route index element={<HomePage />} />
              <Route path="more" element={<MorePage />} />
              {/* Pages by permission (UX only: RLS enforces the same keys). */}
              <Route element={<RequirePermission need="announcements" />}>
                <Route path="announcements" element={<AnnouncementsPage />} />
              </Route>
              <Route element={<RequirePermission need="tickets" />}>
                <Route path="tickets" element={<TicketsPage />} />
                <Route path="tickets/:id" element={<TicketPage />} />
              </Route>
              <Route element={<RequirePermission need={FINANCE_NEED} />}>
                <Route path="finance" element={<FinancePage />} />
              </Route>
              <Route element={<RequirePermission need="finance_reports" />}>
                <Route path="finance/annual-report" element={<AnnualReportPage />} />
              </Route>
              <Route element={<RequirePermission need="directory" />}>
                <Route path="directory" element={<DirectoryPage />} />
              </Route>
              <Route element={<RequirePermission need="maintenance" />}>
                <Route path="maintenance" element={<MaintenancePage />} />
              </Route>
              <Route element={<RequirePermission need="meetings" />}>
                <Route path="meetings" element={<MeetingsPage />} />
                <Route path="meetings/:id" element={<MeetingPage />} />
              </Route>
              <Route element={<RequirePermission need="projects" />}>
                <Route path="projects" element={<ProjectsPage />} />
                <Route path="projects/:id" element={<ProjectPage />} />
              </Route>
              <Route element={<RequirePermission need="polls" />}>
                <Route path="polls" element={<PollsPage />} />
                <Route path="polls/:id" element={<PollPage />} />
              </Route>
              <Route element={<RequirePermission need="suppliers" />}>
                <Route path="suppliers" element={<SuppliersPage />} />
              </Route>
              <Route element={<RequirePermission need="calendar" />}>
                <Route path="calendar" element={<CalendarPage />} />
              </Route>
              <Route element={<RequirePermission need="community" />}>
                <Route path="community" element={<CommunityPage />} />
                <Route path="community/:id" element={<PostPage />} />
              </Route>
              <Route element={<RequirePermission need="documents" />}>
                <Route path="documents" element={<DocumentsPage />} />
              </Route>
              <Route element={<RequireAdmin />}>
                <Route path="apartments" element={<ApartmentsPage />} />
                <Route path="apartments/:id" element={<ApartmentPage />} />
                <Route path="apartments/:id/letter" element={<DebtLetterPage />} />
                <Route path="users" element={<UsersPage />} />
                <Route path="import" element={<ImportPage />} />
                <Route path="import/sync" element={<SyncPage />} />
                <Route path="ev" element={<EvPage />} />
                <Route path="ev/import" element={<EvImportPage />} />
                <Route path="ev/:id" element={<ChargerPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="settings/permissions" element={<PermissionsPage />} />
                <Route path="committee-messages" element={<CommitteeMessagesPage />} />
              </Route>
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  )
}
