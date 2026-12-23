
import {
  HashRouter,
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useParams,
} from 'react-router-dom'

import AuthPage from './AuthPage'
import Catalogue from './Catalogue'
import CreatePage from './CreatePage'
import GuestsPage from './GuestsPage'
import InvitationEditor from './InvitationEditor'
import Landing from './Landing'
import Overview from './Overview'
import PublicInvite from './PublicInvite'
import RsvpPage from './RsvpPage'
import TemplatePreview from './TemplatePreview'
import RsvpsPage from './RsvpsPage'

import { resetDemo } from './mock/server'
import { useLanguage } from './i18n/LanguageContext'

function BrandLogo({ compact = false }: { compact?: boolean }) {
  const { t, language } = useLanguage()

  return (
    <Link
      to="/"
      className="flex shrink-0 items-center gap-2.5"
      aria-label={t.appName}
    >
      <img
        src="/subham-emblem.svg"
        alt=""
        className={
          compact
            ? 'h-10 w-10 object-contain'
            : 'h-11 w-11 object-contain sm:h-12 sm:w-12'
        }
      />

      <span className="flex flex-col">
        <span
          className={`display-heading font-semibold tracking-tight text-[#8F1834] ${
            compact ? 'text-lg' : 'text-xl sm:text-2xl'
          }`}
        >
          {t.appName}
        </span>

        <span className="text-[9px] font-semibold uppercase tracking-[0.13em] text-[#A87937] sm:text-[10px]">
          {language === 'te'
            ? 'అందమైన వివాహ ఆహ్వానాలు'
            : 'Beautiful Wedding Invitations'}
        </span>
      </span>
    </Link>
  )
}

function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage()

  return (
    <div
      className="flex items-center gap-1 rounded-full border border-[#DCC9A8] bg-white/70 p-1"
      aria-label="Choose language"
    >
      <button
        type="button"
        onClick={() => setLanguage('en')}
        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
          language === 'en'
            ? 'bg-[#8F1834] text-white'
            : 'text-muted hover:bg-blush'
        }`}
        aria-pressed={language === 'en'}
      >
        EN
      </button>

      <button
        type="button"
        onClick={() => setLanguage('te')}
        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
          language === 'te'
            ? 'bg-[#8F1834] text-white'
            : 'text-muted hover:bg-blush'
        }`}
        aria-pressed={language === 'te'}
      >
        తెలుగు
      </button>
    </div>
  )
}

const getTabs = (id: string) => [
  [`/weddings/${id}`, 'Overview', true],
  [`/weddings/${id}/invitation`, 'Invitation', false],
  [`/weddings/${id}/guests`, 'Guests & Links', false],
  [`/weddings/${id}/rsvps`, 'RSVPs', false],
  ['/templates', 'Designs', false],
] as const


function PublicLayout() {
  const { t } = useLanguage()

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-ivory text-ink">
      <header className="sticky top-0 z-30 border-b border-[#E9E1D9] bg-ivory/95 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">

          <BrandLogo />

          <nav
            aria-label="Main navigation"
            className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end sm:gap-4"
          >
            <NavLink
              to="/templates"
              className={({ isActive }) =>
                `rounded-full px-3 py-2 text-xs font-semibold transition-colors sm:px-5 sm:text-sm ${
                  isActive
                    ? 'bg-[#F9EBE8] text-[#8F1834]'
                    : 'text-muted hover:bg-white hover:text-ink'
                }`
              }
            >
              {t.nav.designs}
            </NavLink>

            <Link
              to="/auth"
              className="whitespace-nowrap rounded-full bg-[#8F1834] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#75132B] sm:px-6 sm:text-sm"
            >
              {t.nav.ownerDemo}
            </Link>

            <LanguageSwitcher />
          </nav>
        </div>
      </header>

      <Outlet />
    </div>
  )
}


function OwnerLayout() {
  const { language} = useLanguage()
  const { id } = useParams<{ id: string }>()

  const weddingId = id || '1'

  const ownerTabs =
    language === 'te'
      ? [
          [`/weddings/${weddingId}`, 'సారాంశం', true],
          [`/weddings/${weddingId}/invitation`, 'ఆహ్వాన పత్రిక', false],
          [`/weddings/${weddingId}/guests`, 'అతిథులు & లింకులు', false],
          [`/weddings/${weddingId}/rsvps`, 'హాజరు స్పందనలు', false],
          ['/templates', 'డిజైన్లు', false],
        ] as const
      : getTabs(weddingId)

  return (
    <div className="min-h-screen bg-ivory text-ink">
      <header className="sticky top-0 z-30 border-b border-[#E9E1D9] bg-white/95 shadow-sm backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">

          <BrandLogo compact />

          <nav
            aria-label="Owner navigation"
            className="flex flex-wrap items-center gap-1 text-xs sm:gap-2 sm:text-sm"
          >
            {ownerTabs.map(([to, label, end]) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `rounded-full px-3 py-2 transition-colors sm:px-4 ${
                    isActive
                      ? 'bg-[#8F1834] font-semibold text-white'
                      : 'text-stone-700 hover:bg-[#F9EBE8] hover:text-[#8F1834]'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}

            <LanguageSwitcher />

            <button
              type="button"
              onClick={() => {
                resetDemo()
                window.location.reload()
              }}
              className="rounded-full px-3 py-2 text-stone-500 transition hover:bg-stone-100"
            >
              {language === 'te' ? 'డెమో రీసెట్' : 'Reset demo'}
            </button>
          </nav>
        </div>
      </header>

      <Outlet />
    </div>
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
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/templates" element={<Catalogue />} />
          <Route path="/templates/style/:tag" element={<Catalogue />} />
          <Route path="/templates/:key" element={<TemplatePreview />} />
          <Route path="/create/:key" element={<CreatePage />} />
        </Route>

        <Route element={<OwnerLayout />}>
          <Route path="/weddings/:id" element={<Overview />} />
          <Route
            path="/weddings/:id/invitation"
            element={<InvitationEditor />}
          />
          <Route
            path="/weddings/:id/guests"
            element={<GuestsPage />}
          />
          <Route
            path="/weddings/:id/rsvps"
            element={<RsvpsPage />}
          />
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
