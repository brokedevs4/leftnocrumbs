import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ role, children }) {
  const { user, token, verifying } = useAuth()
  const location = useLocation()

  if (verifying) {
    return (
      <div className="min-h-screen grid place-items-center bg-warm-cream px-4">
        <p className="text-sm font-medium text-neutral-600">Checking session...</p>
      </div>
    )
  }

  if (!user || !token) {
    return (
      <Navigate
        to={role === 'business' ? '/business/login' : '/login'}
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    )
  }

  if (role && user.role !== role) {
    return <Navigate to={user.role === 'business' ? '/business/dashboard' : '/explore'} replace />
  }

  return children
}
