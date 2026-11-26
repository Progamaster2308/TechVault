import { useLocation } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'

const fmt = (value) => (value ? new Date(value).toLocaleString('es-MX') : '—')

export default function Profile() {
  const { user, reload } = useAuth()
  const location = useLocation()

  const rows = [
    ['ID en MySQL', user.id],
    ['Username', user.username],
    ['Email', user.email],
    ['Nombre', `${user.first_name || ''} ${user.last_name || ''}`.trim() || '—'],
    ['Teléfono', user.telefono || '—'],
    ['Matrícula', user.matricula || '—'],
    ['Rol', user.is_staff ? 'Administrador / Staff' : 'Cliente'],
    ['Registrado el', fmt(user.date_joined)],
    ['Último login', fmt(user.last_login)],
  ]

  return (
    <>
      {location.state?.justRegistered && (
        <div className="alert alert-ok">
          ✅ Usuario <strong>{user.username}</strong> registrado y guardado en MySQL. Sesión iniciada con JWT.
        </div>
      )}
      <section className="card">
        <div className="status-head">
          <div>
            <h2>Hola, {user.first_name || user.username} 👋</h2>
            <p className="muted">
              Datos obtenidos en vivo de <code>GET /api/v1/auth/me/</code> (Django → MySQL)
            </p>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={reload}>
            Recargar desde la API
          </button>
        </div>
        <dl className="profile-grid">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="small muted">
          🔒 La contraseña nunca viaja en las respuestas de la API (campo <code>password</code> write-only).
        </p>
      </section>
    </>
  )
}
