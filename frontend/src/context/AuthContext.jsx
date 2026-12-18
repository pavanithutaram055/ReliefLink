import { createContext, useContext, useEffect, useState } from 'react'
import { IS_DEV_MOCK_MODE, ROLES } from '../utils/constants'
import { authService } from '../services/auth/authService'
import { MOCK_USERS } from '../mock'

const AuthContext = createContext(null)

const DEV_PREVIEW_USER_IDS = {
  [ROLES.ADMIN]: 1,
  [ROLES.COORDINATOR]: 2,
  [ROLES.NGO]: 4,
  [ROLES.VOLUNTEER]: 7,
  [ROLES.USER]: 11,
}

const STORAGE_KEY = 'relieflink_dev_preview_user'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    if (!IS_DEV_MOCK_MODE) return null
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY)
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [profile, setProfile] = useState(null)
  const [sessionExpired, setSessionExpired] = useState(false)
  const [authLoading, setAuthLoading] = useState(false)
  const [authInitialized, setAuthInitialized] = useState(() => {
    if (IS_DEV_MOCK_MODE) return true
    return !sessionStorage.getItem('relieflink_access_token')
  })

  // Restore live JWT session via GET /api/auth/me on reload
  useEffect(() => {
    if (IS_DEV_MOCK_MODE) return
    const token = sessionStorage.getItem('relieflink_access_token')
    if (!token) {
      setAuthInitialized(true)
      return
    }
    let active = true
    authService
      .getCurrentUser()
      .then(({ data }) => {
        if (!active) return
        if (data?.user) {
          setUser({ ...data.user, _authMode: 'LIVE_API' })
          setProfile(data.profile || null)
        }
      })
      .catch(() => {
        if (!active) return
        sessionStorage.removeItem('relieflink_access_token')
        setUser(null)
        setProfile(null)
      })
      .finally(() => {
        if (active) setAuthInitialized(true)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const handleExpired = () => {
      sessionStorage.removeItem('relieflink_access_token')
      sessionStorage.removeItem(STORAGE_KEY)
      setUser(null)
      setProfile(null)
      setSessionExpired(true)
    }
    window.addEventListener('relieflink:session-expired', handleExpired)
    return () => window.removeEventListener('relieflink:session-expired', handleExpired)
  }, [])

  async function loginWithApi(credentials) {
    setAuthLoading(true)
    setSessionExpired(false)
    try {
      const { data } = await authService.login(credentials)
      if (data?.accessToken) {
        sessionStorage.setItem('relieflink_access_token', data.accessToken)
      }
      setUser({ ...data.user, _authMode: 'LIVE_API' })
      setProfile(data.profile || null)
      return { ok: true, user: data.user, profile: data.profile || null }
    } catch (err) {
      return {
        ok: false,
        error: err?.friendlyMessage || 'Authentication failed. Please check your credentials.',
      }
    } finally {
      setAuthLoading(false)
    }
  }

  async function registerWithApi(payload) {
    setAuthLoading(true)
    try {
      const { data } = await authService.register(payload)
      return { ok: true, data }
    } catch (err) {
      return {
        ok: false,
        error: err?.friendlyMessage || 'Registration failed. Please verify your inputs.',
      }
    } finally {
      setAuthLoading(false)
    }
  }

  function enterDevPreview(role, overrideUser = null) {
    if (!IS_DEV_MOCK_MODE) return null
    setSessionExpired(false)
    const matched =
      overrideUser ||
      MOCK_USERS.find((u) => u.id === DEV_PREVIEW_USER_IDS[role]) ||
      MOCK_USERS.find((u) => u.role === role)

    if (!matched) return null
    const previewSession = { ...matched, _authMode: 'DEV_PREVIEW_ONLY' }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(previewSession))
    setUser(previewSession)
    return previewSession
  }

  function updateCurrentUserLocally(patch) {
    setUser((prev) => {
      if (!prev) return prev
      const next = { ...prev, ...patch }
      if (IS_DEV_MOCK_MODE) {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      }
      return next
    })
  }

  async function logout() {
    if (!IS_DEV_MOCK_MODE && sessionStorage.getItem('relieflink_access_token')) {
      try {
        await authService.logout()
      } catch {
        // Proceed with client session cleanup even if token already expired
      }
    }
    sessionStorage.removeItem('relieflink_access_token')
    sessionStorage.removeItem(STORAGE_KEY)
    setUser(null)
    setProfile(null)
    setSessionExpired(false)
  }

  function triggerSessionExpiredPreview() {
    window.dispatchEvent(new CustomEvent('relieflink:session-expired'))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAuthenticated: Boolean(user),
        isDevPreview: IS_DEV_MOCK_MODE && user?._authMode === 'DEV_PREVIEW_ONLY',
        isMockModeEnabled: IS_DEV_MOCK_MODE,
        sessionExpired,
        authLoading,
        authInitialized,
        loginWithApi,
        registerWithApi,
        enterDevPreview,
        updateCurrentUserLocally,
        logout,
        triggerSessionExpiredPreview,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
