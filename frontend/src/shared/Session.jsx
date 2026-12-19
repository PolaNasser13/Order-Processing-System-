import { createContext, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getCurrentUser } from '../auth/api'

const STORAGE_KEY = 'alexbook_user'
const SessionContext = createContext(null)

function readStoredUser() {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || !parsed.userId || !parsed.role) return null
    return {
      userId: parsed.userId,
      role: parsed.role,
      firstName: parsed.firstName || '',
      lastName: parsed.lastName || '',
      profileImage: parsed.profileImage || '',
    }
  } catch {
    return null
  }
}

function writeStoredUser(user) {
  if (!user) {
    window.sessionStorage.removeItem(STORAGE_KEY)
    return
  }
  const minimal = {
    userId: user.userId,
    role: user.role,
    firstName: user.firstName,
    lastName: user.lastName,
    profileImage: user.profileImage || '',
  }
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(minimal))
}

export function SessionProvider({ children }) {
  const [user, setUser] = useState(readStoredUser)
  const [ready, setReady] = useState(false)
  const navigate = useNavigate()

  const signIn = (nextUser) => {
    const normalized = {
      userId: nextUser.userId,
      role: nextUser.role,
      firstName: nextUser.firstName,
      lastName: nextUser.lastName,
      profileImage: nextUser.profileImage || '',
    }
    writeStoredUser(normalized)
    setUser(normalized)
  }

  const updateUser = (patch) => {
    setUser((prev) => {
      if (!prev) return prev
      const next = { ...prev, ...patch }
      writeStoredUser(next)
      return next
    })
  }

  const signOut = () => {
    writeStoredUser(null)
    setUser(null)
    window.dispatchEvent(new CustomEvent('user-signed-out'))
    window.dispatchEvent(new CustomEvent('cart-changed', { detail: { count: 0 } }))
    window.dispatchEvent(new CustomEvent('admin-requests-changed', { detail: { count: 0 } }))
  }

  useEffect(() => {
    let active = true
    getCurrentUser()
      .then((me) => {
        if (!active) return
        if (!me || !me.userId || !me.role) {
          writeStoredUser(null)
          setUser(null)
          return
        }
        const normalized = {
          userId: me.userId,
          role: me.role,
          firstName: me.firstName || '',
          lastName: me.lastName || '',
          profileImage: me.profileImage || '',
        }
        writeStoredUser(normalized)
        setUser(normalized)
      })
      .catch((err) => {
        if (!active) return
        if (err?.status === 401) {
          writeStoredUser(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (active) setReady(true)
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const onExpired = () => {
      writeStoredUser(null)
      setUser(null)
      window.dispatchEvent(new CustomEvent('user-signed-out'))
      window.dispatchEvent(new CustomEvent('cart-changed', { detail: { count: 0 } }))
      window.dispatchEvent(new CustomEvent('admin-requests-changed', { detail: { count: 0 } }))
      navigate('/auth', { replace: true })
    }
    window.addEventListener('session-expired', onExpired)
    return () => window.removeEventListener('session-expired', onExpired)
  }, [navigate])

  return (
    <SessionContext.Provider value={{ user, ready, signIn, updateUser, signOut }}>
      {children}
    </SessionContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useSession() {
  return useContext(SessionContext)
}
