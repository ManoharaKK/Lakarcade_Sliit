'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import Navbar from '@/components/Navbar/navbar'
import { API_BASE_URL } from '@/lib/apiBase'
import { useAdminSession } from '@/components/hooks/useAdminSession'
import { clearAdminGateCookie, setAdminGateCookie } from '@/lib/adminGate'

export default function AdminLoginPage() {
  const router = useRouter()
  const { setAdminSession } = useAdminSession()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null
    if (!token) return
    axios
      .get(`${API_BASE_URL}/api/admin/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(() => {
        setAdminGateCookie()
        router.replace('/dashboard')
      })
      .catch(() => {
        localStorage.removeItem('adminToken')
        localStorage.removeItem('adminUser')
        clearAdminGateCookie()
      })
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!username.trim() || !password) {
      setError('Enter username and password.')
      return
    }
    setLoading(true)
    try {
      const { data } = await axios.post(`${API_BASE_URL}/api/admin/login`, {
        username: username.trim(),
        password,
      })
      const token = data?.data?.token
      const admin = data?.data?.admin
      if (!token || !admin?.username) {
        setError('Unexpected response from server.')
        return
      }
      setAdminSession(token, { username: admin.username })
      router.push('/dashboard')
    } catch (err: unknown) {
      const ax = err as { response?: { data?: { message?: string } } }
      setError(ax.response?.data?.message || 'Login failed.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'w-full px-3 py-2.5 text-sm border border-lightbrown/40 bg-white text-blackbrown rounded-none focus:outline-none focus:border-secondarybrown focus:ring-1 focus:ring-secondarybrown transition-colors'

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden bg-gradient-to-b from-blackbrown via-darkbrown to-blackbrown">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_-10%,rgba(246,231,202,0.14),transparent_55%)]"
        aria-hidden
      />
      <Navbar />
      {/* pt-* offsets fixed navbar so the card is centered in the visible viewport */}
      <main className="relative flex min-h-[100dvh] flex-col items-center justify-center px-4 pb-10 pt-40 sm:px-6 sm:pt-44">
        <div className="w-full max-w-[440px] border border-primary/25 bg-[#FFFCF7] shadow-[0_28px_80px_-12px_rgba(41,14,10,0.55)] rounded-none">
          <div className="border-b border-secondarybrown/20 bg-primary/90 px-6 py-5 sm:px-8">
            <h1 className="text-lg font-semibold uppercase tracking-[0.14em] text-blackbrown sm:text-xl">
              Admin sign in
            </h1>
            <p className="mt-2 text-xs text-blackbrown/75 sm:text-sm">
              Dashboard access only. Member login:{' '}
              <Link
                href="/"
                className="font-medium text-secondarybrown underline underline-offset-2 hover:text-darkbrown"
              >
                use Account on the site
              </Link>
              .
            </p>
          </div>
          <div className="px-6 py-7 sm:px-8 sm:py-8">
            {error && (
              <div className="mb-5 border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800 rounded-none">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="admin-username"
                  className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-blackbrown/80"
                >
                  Username
                </label>
                <input
                  id="admin-username"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-blackbrown/80"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-none bg-secondarybrown py-3 text-sm font-semibold uppercase tracking-[0.08em] text-primary transition-colors hover:bg-darkbrown disabled:opacity-50"
              >
                {loading ? 'Signing in…' : 'Sign in to dashboard'}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}
