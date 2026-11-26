import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'

const DEMO = [
  { label: 'Admin', id: 'admin@techvault.com', pass: 'admin123' },
  { label: 'Staff', id: 'progamaster@techvault.com', pass: 'progamaster' },
  { label: 'Cliente', id: 'carlos.lopez@techvault.com', pass: 'cliente2024' },
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(identifier, password)
      navigate(location.state?.from || '/perfil')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-wrap">
      <form className="card form" onSubmit={submit}>
        <h2>Iniciar sesión</h2>
        <p className="muted">
          POST <code>/api/v1/auth/token/</code> · acepta username o email
        </p>
        {error && <div className="alert alert-error">{error}</div>}
        <label>
          Username o email
          <input value={identifier} onChange={(e) => setIdentifier(e.target.value)} required autoFocus />
        </label>
        <label>
          Contraseña
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Entrando…' : 'Entrar'}
        </button>
        <p className="muted small">
          ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
        </p>
        <div className="demo">
          <span className="small muted">Cuentas de prueba (seed):</span>
          {DEMO.map((d) => (
            <button
              type="button"
              key={d.id}
              className="chip"
              onClick={() => {
                setIdentifier(d.id)
                setPassword(d.pass)
              }}
            >
              {d.label}
            </button>
          ))}
        </div>
      </form>
    </div>
  )
}
