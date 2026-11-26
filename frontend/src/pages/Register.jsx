import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'

const EMPTY = {
  username: '',
  email: '',
  first_name: '',
  last_name: '',
  telefono: '',
  matricula: '',
  password: '',
  password2: '',
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await register(form)
      navigate('/perfil', { state: { justRegistered: true } })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-wrap">
      <form className="card form form-wide" onSubmit={submit}>
        <h2>Crear cuenta</h2>
        <p className="muted">
          POST <code>/api/v1/auth/register/</code> · el usuario se guarda en MySQL
        </p>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-grid">
          <label>
            Username *
            <input value={form.username} onChange={set('username')} required autoFocus />
          </label>
          <label>
            Email *
            <input type="email" value={form.email} onChange={set('email')} required />
          </label>
          <label>
            Nombre
            <input value={form.first_name} onChange={set('first_name')} />
          </label>
          <label>
            Apellidos
            <input value={form.last_name} onChange={set('last_name')} />
          </label>
          <label>
            Teléfono
            <input value={form.telefono} onChange={set('telefono')} placeholder="+52 662 000 0000" />
          </label>
          <label>
            Matrícula
            <input value={form.matricula} onChange={set('matricula')} placeholder="TECH-2026-001" />
          </label>
          <label>
            Contraseña *
            <input type="password" value={form.password} onChange={set('password')} required minLength={6} />
          </label>
          <label>
            Confirmar contraseña *
            <input type="password" value={form.password2} onChange={set('password2')} required minLength={6} />
          </label>
        </div>
        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Registrando…' : 'Registrarme'}
        </button>
        <p className="muted small">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </form>
    </div>
  )
}
