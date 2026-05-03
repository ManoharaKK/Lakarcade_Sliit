'use client'

import { useCallback, useEffect, useState } from 'react'

const TOKEN_KEY = 'token'
const USER_KEY = 'user'

export type StoredUser = {
  firstName?: string
  lastName?: string
  username?: string
  email?: string
  _id?: string
}

export function useUserSession() {
  const [user, setUser] = useState<StoredUser | null>(null)
  const [mounted, setMounted] = useState(false)

  const refresh = useCallback(() => {
    if (typeof window === 'undefined') return
    const t = localStorage.getItem(TOKEN_KEY)
    const raw = localStorage.getItem(USER_KEY)
    if (!t || !raw) {
      setUser(null)
      return
    }
    try {
      setUser(JSON.parse(raw) as StoredUser)
    } catch {
      setUser(null)
    }
  }, [])

  useEffect(() => {
    setMounted(true)
    refresh()
    const onChange = () => refresh()
    window.addEventListener('storage', onChange)
    window.addEventListener('user-session-change', onChange)
    return () => {
      window.removeEventListener('storage', onChange)
      window.removeEventListener('user-session-change', onChange)
    }
  }, [refresh])

  const setSession = useCallback((token: string, userObj: StoredUser) => {
    if (typeof window === 'undefined') return
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(userObj))
    setUser(userObj)
    window.dispatchEvent(new Event('user-session-change'))
  }, [])

  const clearSession = useCallback(() => {
    if (typeof window === 'undefined') return
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setUser(null)
    window.dispatchEvent(new Event('user-session-change'))
  }, [])

  return {
    user,
    mounted,
    isLoggedIn: !!user,
    setSession,
    clearSession,
  }
}
