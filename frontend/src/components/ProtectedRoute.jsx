import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'

export default function ProtectedRoute({ children, staffOnly = false }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <div className="card muted">Verificando sesión…</div>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  if (staffOnly && !user.is_staff) {
    return (
      <div className="card alert alert-error">
        Esta sección es solo para administradores (is_staff). Inicia sesión con <code>admin@techvault.com</code>.
      </div>
    )
  }
  return children
}
