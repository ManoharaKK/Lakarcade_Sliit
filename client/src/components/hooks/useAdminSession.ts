'use client'

import { useCallback, useEffect, useState } from 'react'
import { clearAdminGateCookie, setAdminGateCookie } from '@/lib/adminGate'

export const ADMIN_TOKEN_KEY = 'adminToken'
export const ADMIN_USER_KEY = 'adminUser'

function readHasAdminToken(): boolean {
  if (typeof window === 'undefined') return false
  return !!localStorage.getItem(ADMIN_TOKEN_KEY)
}

export function useAdminSession() {
  const [isAdmin, setIsAdmin] = useState(false)
  const [mounted, setMounted] = useState(false)

  const clearAdminSession = useCallback(() => {
    if (typeof window === 'undefined') return
    localStorage.removeItem(ADMIN_TOKEN_KEY)
    localStorage.removeItem(ADMIN_USER_KEY)
    clearAdminGateCookie()
    setIsAdmin(false)
    window.dispatchEvent(new Event('admin-session-change'))
  }, [])

  const setAdminSession = useCallback((token: string, admin: { username: string }) => {
    if (typeof window === 'undefined') return
    localStorage.setItem(ADMIN_TOKEN_KEY, token)
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(admin))
    setAdminGateCookie()
    setIsAdmin(true)
    window.dispatchEvent(new Event('admin-session-change'))
  }, [])

  useEffect(() => {
    setMounted(true)
    setIsAdmin(readHasAdminToken())

    const onStorage = (e: StorageEvent) => {
      if (e.key === ADMIN_TOKEN_KEY || e.key === null) {
        setIsAdmin(readHasAdminToken())
      }
    }
    const onCustom = () => setIsAdmin(readHasAdminToken())

    window.addEventListener('storage', onStorage)
    window.addEventListener('admin-session-change', onCustom)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('admin-session-change', onCustom)
    }
  }, [])

  return { isAdmin, mounted, setAdminSession, clearAdminSession }
}
