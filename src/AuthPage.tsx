
import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { api, setAuthToken } from './api'

type AuthResponse = {
  message: string
  token: string
  user: {
    id: number
    name: string
    email: string
  }
}

export default function AuthPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [mode, setMode] = useState<'login' | 'register'>('register')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const redirect = searchParams.get('redirect') || '/'

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrors([])

    if (mode === 'register' && password !== passwordConfirmation) {
      setErrors(['Passwords do not match.'])
      return
    }

    setLoading(true)

    try {
      const response = await api<AuthResponse>(
        'POST',
        mode === 'register' ? '/register' : '/login',
        mode === 'register'
          ? {
              name,
              email,
              password,
              password_confirmation: passwordConfirmation,
            }
          : {
              email,
              password,
            },
      )

      setAuthToken(response.token)

      navigate(redirect, { replace: true })
    } catch (error) {
      const apiError = error as {
        message?: string
        errors?: Record<string, string[]>
      }

      const validationErrors = apiError.errors
        ? Object.values(apiError.errors).flat()
        : []

      setErrors(
        validationErrors.length > 0
          ? validationErrors
          : [apiError.message || 'Something went wrong. Please try again.'],
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-ivory px-4 py-12 text-ink">
      <div className="mx-auto max-w-md">
        <Link to="/" className="display-heading text-2xl font-semibold">
          Wedding System
        </Link>

        <div className="mt-8 rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
          <h1 className="display-heading text-3xl font-semibold">
            {mode === 'register' ? 'Create your account' : 'Welcome back'}
          </h1>

          <p className="mt-2 text-sm text-muted">
            {mode === 'register'
              ? 'Create an account to save and manage your wedding invitation.'
              : 'Log in to continue managing your wedding invitation.'}
          </p>

          <div className="mt-6 grid grid-cols-2 rounded-full bg-blush p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login')
                setErrors([])
              }}
              className={`rounded-full py-2 text-sm font-medium ${
                mode === 'login'
                  ? 'bg-rose-700 text-white'
                  : 'text-muted'
              }`}
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('register')
                setErrors([])
              }}
              className={`rounded-full py-2 text-sm font-medium ${
                mode === 'register'
                  ? 'bg-rose-700 text-white'
                  : 'text-muted'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <label className="block text-sm text-muted">
                Full name
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoComplete="name"
                  className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm text-ink focus:border-rose-500 focus:outline-none"
                  placeholder="Your name"
                />
              </label>
            )}

            <label className="block text-sm text-muted">
              Email address
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm text-ink focus:border-rose-500 focus:outline-none"
                placeholder="you@example.com"
              />
            </label>

            <label className="block text-sm text-muted">
              Password
              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={
                  mode === 'register'
                    ? 'new-password'
                    : 'current-password'
                }
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm text-ink focus:border-rose-500 focus:outline-none"
                placeholder="At least 8 characters"
              />
            </label>

            {mode === 'register' && (
              <label className="block text-sm text-muted">
                Confirm password
                <input
                  required
                  type="password"
                  minLength={8}
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  autoComplete="new-password"
                  className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2 text-sm text-ink focus:border-rose-500 focus:outline-none"
                  placeholder="Enter your password again"
                />
              </label>
            )}

            {errors.length > 0 && (
              <div
                role="alert"
                className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700"
              >
                <ul className="list-disc space-y-1 pl-4">
                  {errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-rose-700 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-rose-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? 'Please wait...'
                : mode === 'register'
                  ? 'Create account'
                  : 'Login'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-muted">
            You can customise your invitation before creating an account.
          </p>
        </div>

        <p className="mt-5 text-center text-sm text-muted">
          <Link to="/" className="text-rose-700 underline">
            Back to home
          </Link>
        </p>
      </div>
    </main>
  )
}
