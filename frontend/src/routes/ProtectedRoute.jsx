import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * UX-LEVEL PROTECTED ROUTE GUARD ONLY.
 * Real authorization and token validation MUST be enforced by Spring Security on the backend.
 */
export default function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, user, sessionExpired } = useAuth()
  const location = useLocation()

  if (sessionExpired) {
    return <Navigate to="/session-expired" replace />
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return children
}
