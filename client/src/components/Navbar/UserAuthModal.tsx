'use client'

import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { API_BASE_URL } from '@/lib/apiBase'
import type { StoredUser } from '@/components/hooks/useUserSession'

type Mode = 'login' | 'signup'

type Props = {
  open: boolean
  onClose: () => void
  initialMode?: Mode
  onLoggedIn: (token: string, user: StoredUser) => void
  /** If set, failed user login (401) will try admin username + password (same popup). */
  onAdminLoggedIn?: (token: string, admin: { username: string }) => void
}

export default function UserAuthModal({
  open,
  onClose,
  initialMode = 'login',
  onLoggedIn,
  onAdminLoggedIn,
}: Props) {
  const [mode, setMode] = useState<Mode>(initialMode)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [loginIdentifier, setLoginIdentifier] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [signupSuccess, setSignupSuccess] = useState(false)

  useEffect(() => {
    if (open) {
      setMode(initialMode)
      setErrors({})
      setSignupSuccess(false)
    }
  }, [open, initialMode])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    const id = loginIdentifier.trim()
    if (!id || !loginPassword) {
      setErrors({ general: 'Enter email or username and password.' })
      return
    }
    setLoading(true)
    try {
      // Send both `login` and `email` so older servers that only read `email` still get the identifier.
      const { data } = await axios.post(`${API_BASE_URL}/api/users/login`, {
        login: id,
        email: id,
        password: loginPassword,
      })
      const token = data?.data?.token
      const user = data?.data?.user as StoredUser | undefined
      if (!token || !user) {
        setErrors({ general: 'Unexpected response from server.' })
        return
      }
      onLoggedIn(token, user)
      onClose()
      setLoginPassword('')
    } catch (err: unknown) {
      const ax = err as {
        response?: {
          status?: number
          data?: { message?: string; errors?: { field: string; message: string }[] }
        }
      }
      const status = ax.response?.status
      const d = ax.response?.data

      if (status === 401 && onAdminLoggedIn) {
        try {
          const { data: adminData } = await axios.post(`${API_BASE_URL}/api/admin/login`, {
            username: id.toLowerCase(),
            password: loginPassword,
          })
          const adminToken = adminData?.data?.token
          const admin = adminData?.data?.admin as { username?: string } | undefined
          if (adminToken && admin?.username) {
            onAdminLoggedIn(adminToken, { username: admin.username })
            onClose()
            setLoginPassword('')
            return
          }
        } catch {
          /* use user error below */
        }
      }

      if (d?.errors?.length) {
        const next: Record<string, string> = {}
        d.errors.forEach((x) => {
          next[x.field] = x.message
        })
        setErrors(next)
      } else {
        setErrors({
          general: d?.message || 'Invalid email, username, or password.',
        })
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    const next: Record<string, string> = {}
    if (!firstName.trim()) next.firstName = 'Required'
    if (!lastName.trim()) next.lastName = 'Required'
    if (!username.trim()) next.username = 'Required'
    if (!email.trim()) next.email = 'Required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Invalid email'
    if (!password) next.password = 'Required'
    else if (password.length < 6) next.password = 'At least 6 characters'
    if (password !== confirmPassword) next.confirmPassword = 'Passwords do not match'
    if (Object.keys(next).length) {
      setErrors(next)
      return
    }
    setLoading(true)
    try {
      await axios.post(`${API_BASE_URL}/api/users`, {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: username.trim(),
        email: email.trim(),
        password,
        confirmPassword,
      })
      setMode('login')
      setLoginIdentifier(email.trim())
      setErrors({})
      setPassword('')
      setConfirmPassword('')
      setSignupSuccess(true)
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string; errors?: { field: string; message: string }[] } } }
      const d = ax.response?.data
      if (d?.errors?.length) {
        const fe: Record<string, string> = {}
        d.errors.forEach((x) => {
          fe[x.field] = x.message
        })
        setErrors(fe)
      } else {
        setErrors({ general: d?.message || 'Sign up failed.' })
      }
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full px-3 py-2.5 text-sm border border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-400 rounded-none focus:outline-none focus:border-[#693422] focus:ring-1 focus:ring-[#693422] transition-colors'

  return (
    <div
      className="fixed inset-0 z-[100] flex min-h-[100dvh] items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-auth-modal-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-neutral-950/65 backdrop-blur-[3px]"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="relative flex w-full max-w-[440px] flex-col overflow-hidden border border-neutral-200 bg-white shadow-[0_24px_64px_-16px_rgba(0,0,0,0.35)] max-h-[min(90vh,720px)] rounded-none">
        <div className="flex shrink-0 items-stretch border-b border-neutral-200 bg-neutral-50">
          <div className="grid min-h-[52px] flex-1 grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setMode('login')
                setErrors({})
                setSignupSuccess(false)
              }}
              className={`text-xs font-semibold uppercase tracking-[0.12em] transition-colors sm:text-sm ${
                mode === 'login'
                  ? 'border-b-2 border-[#693422] bg-white text-[#290E0A]'
                  : 'border-b-2 border-transparent text-neutral-500 hover:bg-neutral-100/80 hover:text-neutral-800'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup')
                setErrors({})
                setSignupSuccess(false)
              }}
              className={`text-xs font-semibold uppercase tracking-[0.12em] transition-colors sm:text-sm ${
                mode === 'signup'
                  ? 'border-b-2 border-[#693422] bg-white text-[#290E0A]'
                  : 'border-b-2 border-transparent text-neutral-500 hover:bg-neutral-100/80 hover:text-neutral-800'
              }`}
            >
              Sign up
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex w-12 shrink-0 items-center justify-center border-l border-neutral-200 text-xl leading-none text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 sm:w-14"
            aria-label="Close dialog"
          >
            ×
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-7 sm:px-8 sm:py-8">
          <h2 id="user-auth-modal-title" className="sr-only">
            {mode === 'login' ? 'Sign in' : 'Create account'}
          </h2>
          <p className="mb-6 text-xs text-neutral-500 sm:text-sm">
            {mode === 'login'
              ? 'Use your member email or username. Admins can use their dashboard username.'
              : 'Create a member account to shop and track your activity.'}
          </p>

          {errors.general && (
            <div className="mb-4 border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800 rounded-none">
              {errors.general}
            </div>
          )}

          {mode === 'login' && signupSuccess && (
            <div className="mb-4 border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900 rounded-none">
              Account created. You can sign in now.
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label htmlFor="ua-login" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-neutral-700">
                  Email or username
                </label>
                <input
                  id="ua-login"
                  type="text"
                  autoComplete="username"
                  value={loginIdentifier}
                  onChange={(e) => setLoginIdentifier(e.target.value)}
                  className={`${inputClass} ${errors.login || errors.email ? 'border-red-500' : ''}`}
                  placeholder="you@example.com or your_username"
                />
                {(errors.login || errors.email) && (
                  <p className="mt-1 text-xs text-red-600">{errors.login || errors.email}</p>
                )}
              </div>
              <div>
                <label htmlFor="ua-password" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-neutral-700">
                  Password
                </label>
                <input
                  id="ua-password"
                  type="password"
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className={`${inputClass} ${errors.password ? 'border-red-500' : ''}`}
                />
                {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-none bg-[#693422] py-3 text-sm font-semibold uppercase tracking-[0.08em] text-[#fafaf9] transition-colors hover:bg-[#4B2B23] disabled:opacity-50"
              >
                {loading ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-neutral-700">
                    First name
                  </label>
                  <input
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className={`${inputClass} ${errors.firstName ? 'border-red-500' : ''}`}
                  />
                  {errors.firstName && <p className="mt-1 text-xs text-red-600">{errors.firstName}</p>}
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-neutral-700">
                    Last name
                  </label>
                  <input
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={`${inputClass} ${errors.lastName ? 'border-red-500' : ''}`}
                  />
                  {errors.lastName && <p className="mt-1 text-xs text-red-600">{errors.lastName}</p>}
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-neutral-700">Username</label>
                <input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  className={`${inputClass} ${errors.username ? 'border-red-500' : ''}`}
                />
                {errors.username && <p className="mt-1 text-xs text-red-600">{errors.username}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-neutral-700">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  className={`${inputClass} ${errors.email ? 'border-red-500' : ''}`}
                />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-neutral-700">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  className={`${inputClass} ${errors.password ? 'border-red-500' : ''}`}
                />
                {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-neutral-700">
                  Confirm password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  className={`${inputClass} ${errors.confirmPassword ? 'border-red-500' : ''}`}
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>
                )}
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-none bg-[#693422] py-3 text-sm font-semibold uppercase tracking-[0.08em] text-[#fafaf9] transition-colors hover:bg-[#4B2B23] disabled:opacity-50"
              >
                {loading ? 'Creating account…' : 'Create account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
