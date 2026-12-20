import { HashRouter, Link, NavLink, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import Catalogue from './Catalogue'
import CreatePage from './CreatePage'
import GuestsPage from './GuestsPage'
import InvitationEditor from './InvitationEditor'
import Landing from './Landing'
import Overview from './Overview'
import PublicInvite from './PublicInvite'
import RsvpPage from './RsvpPage'
import { resetDemo } from './mock/server'
import TemplatePreview from './TemplatePreview'
import RsvpsPage from './RsvpsPage'
import { useLanguage } from './i18n/LanguageContext'

function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage()

  return (
    <div className="flex items-center gap-1 rounded-full border border-line p-1">
      <button
        onClick={() => setLanguage('en')}
        className={`rounded-full px-3 py-1 text-xs ${language === 'en' ? 'bg-rose-700 text-white' : 'text-muted'}`}
        aria-pressed={language === 'en'}
      >
        EN
      </button>
      <button
        onClick={() => setLanguage('te')}
        className={`rounded-full px-3 py-1 text-xs ${language === 'te' ? 'bg-rose-700 text-white' : 'text-muted'}`}
        aria-pressed={language === 'te'}
      >
        తెలుగు
      </button>
    </div>
  )
}

const tabs = [
  ['/weddings/1', 'Overview', true],
  ['/weddings/1/invitation', 'Invitation', false],
  ['/weddings/1/guests', 'Guests & links', false],
  ['/weddings/1/rsvps', 'RSVPs', false],
  ['/templates', 'Designs', false],
] as const

function PublicLayout() {
  const { t } = useLanguage()
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link to="/" className="display-heading flex items-center gap-2 text-xl font-semibold">
            <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full bg-rose-600" />
            {t.appName}
          </Link>
          <nav aria-label="Main" className="flex flex-wrap items-center gap-1">
            <NavLink
              to="/templates"
              className={({ isActive }) => `rounded-full px-4 py-1.5 text-sm transition-colors ${isActive ? 'bg-blush font-medium text-ink' : 'text-muted hover:text-ink'}`}
            >
              {t.nav.designs}
            </NavLink>
            <Link to="/weddings/1" className="ml-1 rounded-full bg-rose-700 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-rose-800">
              {t.nav.ownerDemo}
            </Link>
            <div className="ml-2">
              <LanguageSwitcher />
            </div>
          </nav>
        </div>
      </header>
      <Outlet />
    </div>
  )
}

function OwnerLayout() {
  const { language } = useLanguage()
  const ownerTabs = language === 'te'
    ? [
        ['/weddings/1', 'సారాంశం', true],
        ['/weddings/1/invitation', 'ఆహ్వాన పత్రిక', false],
        ['/weddings/1/guests', 'అతిథులు & లింకులు', false],
        ['/weddings/1/rsvps', 'హాజరు స్పందనలు', false],
        ['/templates', 'డిజైన్లు', false],
      ] as const
    : tabs

  return (
    <>
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link to="/weddings/1" className="font-semibold text-stone-900">
            Wedding System
          </Link>

          <nav className="flex flex-wrap items-center gap-1 text-sm">
            {ownerTabs.map(([to, label, end]) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `rounded-md px-3 py-1.5 ${isActive ? 'bg-rose-700 text-white' : 'text-stone-700 hover:bg-stone-100'}`}
              >
                {label}
              </NavLink>
            ))}
            <LanguageSwitcher />
            <button
              onClick={() => {
                resetDemo()
                window.location.reload()
              }}
              className="rounded-md px-3 py-1.5 text-stone-500 hover:bg-stone-100"
            >
              {language === 'te' ? 'డెమో రీసెట్' : 'Reset demo'}
            </button>
          </nav>
        </div>
      </header>
      <Outlet />
    </>
  )
}

function GuestLayout() {
  return <Outlet />
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/templates" element={<Catalogue />} />
          <Route path="/templates/style/:tag" element={<Catalogue />} />
          <Route path="/templates/:key" element={<TemplatePreview />} />
          <Route path="/create/:key" element={<CreatePage />} />
        </Route>
        <Route element={<OwnerLayout />}>
          <Route path="/weddings/:id" element={<Overview />} />
          <Route path="/weddings/:id/invitation" element={<InvitationEditor />} />
          <Route path="/weddings/:id/guests" element={<GuestsPage />} />
          <Route path="/weddings/:id/rsvps" element={<RsvpsPage />} />
        </Route>
        <Route element={<GuestLayout />}>
          <Route path="/rsvp/:token" element={<RsvpPage />} />
          <Route path="/invite/:slug" element={<PublicInvite />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  )
}
