import { HashRouter, Link, NavLink, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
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

// Set to the public GitHub URL once the repository is public; the link is hidden while it is empty.
const REPO_URL = 'https://github.com/Ali-Imran01/wedding-showcase'

const tabs = [
  ['/weddings/1', 'Overview', true],
  ['/weddings/1/invitation', 'Invitation', false],
  ['/weddings/1/guests', 'Guests & links', false],
  ['/weddings/1/rsvps', 'RSVPs', false],
  ['/templates', 'Designs', false],
] as const

function Disclosure() {
  return (
    <p role="note" className="bg-amber-50 px-4 py-2 text-center text-xs text-amber-900">
      <strong>Interactive demo with invented data.</strong> It runs entirely in your browser: nothing is sent anywhere. Your changes are kept in this browser only; use Reset demo to start over.
      The real product is a Laravel 12 + MySQL + React app.{' '}
      {REPO_URL && (
        <a href={REPO_URL} className="underline" target="_blank" rel="noopener noreferrer">
          View the code
        </a>
      )}
    </p>
  )
}

// Public pages of the demo: the landing page and the design catalogue.
function PublicLayout() {
  return (
    <div className="min-h-screen bg-ivory text-ink">
      <Disclosure />
      <header className="sticky top-0 z-30 border-b border-line bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link to="/" className="display-heading flex items-center gap-2 text-xl font-semibold">
            <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full bg-rose-600" />
            Wedding System <span className="text-sm font-normal text-muted">demo</span>
          </Link>
          <nav aria-label="Main" className="flex flex-wrap items-center gap-1">
            <NavLink
              to="/templates"
              className={({ isActive }) => `rounded-full px-4 py-1.5 text-sm transition-colors ${isActive ? 'bg-blush font-medium text-ink' : 'text-muted hover:text-ink'}`}
            >
              Designs
            </NavLink>
            <Link to="/weddings/1" className="ml-1 rounded-full bg-rose-700 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-rose-800">
              Try the owner demo
            </Link>
          </nav>
        </div>
      </header>
      <Outlet />
    </div>
  )
}

function OwnerLayout() {
  return (
    <>
      <Disclosure />
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link to="/weddings/1" className="font-semibold text-stone-900">
            Wedding System <span className="font-normal text-stone-500">· demo</span>
          </Link>
          <nav className="flex flex-wrap gap-1 text-sm">
            {tabs.map(([to, label, end]) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) => `rounded-md px-3 py-1.5 ${isActive ? 'bg-rose-700 text-white' : 'text-stone-700 hover:bg-stone-100'}`}
              >
                {label}
              </NavLink>
            ))}
            <button
              onClick={() => {
                resetDemo()
                window.location.reload()
              }}
              className="rounded-md px-3 py-1.5 text-stone-500 hover:bg-stone-100"
            >
              Reset demo
            </button>
          </nav>
        </div>
      </header>
      <Outlet />
    </>
  )
}

// Guests see the product without the owner chrome, but a slim bar says where they are and how to get back.
function GuestLayout() {
  const { pathname } = useLocation()
  return (
    <>
      <div className="flex items-center justify-between bg-stone-900 px-4 py-2 text-xs text-white">
        <span>Demo: you are viewing this as a {pathname.startsWith('/rsvp') ? 'guest (private RSVP link)' : 'visitor (public invitation)'}.</span>
        <Link to="/weddings/1/guests" className="underline">
          Back to the owner view
        </Link>
      </div>
      <Outlet />
    </>
  )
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
