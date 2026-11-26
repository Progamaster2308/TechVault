import { useEffect, useMemo, useState } from 'react'
import { api } from '../api.js'

export default function Users() {
  const [users, setUsers] = useState([])
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    api
      .users()
      .then(setUsers)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return users
    return users.filter((u) =>
      [u.username, u.email, u.matricula, u.telefono].some((v) => (v || '').toLowerCase().includes(q)),
    )
  }, [users, query])

  const newestId = users.reduce((max, u) => Math.max(max, u.id), 0)

  return (
    <section className="card">
      <div className="status-head">
        <div>
          <h2>Usuarios registrados en MySQL</h2>
          <p className="muted">
            <code>GET /api/v1/users/</code> · permiso <code>IsAdminUser</code> · {users.length} usuarios
          </p>
        </div>
        <div className="row">
          <input className="search" placeholder="Buscar…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <button className="btn btn-ghost btn-sm" onClick={load}>
            Recargar
          </button>
        </div>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <p className="muted">Cargando…</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Username</th>
                <th>Email</th>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Matrícula</th>
                <th>Rol</th>
                <th>Registrado</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr key={u.id} className={u.id === newestId ? 'row-new' : ''}>
                  <td>{u.id}</td>
                  <td>
                    <strong>{u.username}</strong>
                    {u.id === newestId && <span className="tag-new">más reciente</span>}
                  </td>
                  <td>{u.email}</td>
                  <td>{`${u.first_name} ${u.last_name}`.trim() || '—'}</td>
                  <td>{u.telefono || '—'}</td>
                  <td>{u.matricula || '—'}</td>
                  <td>{u.is_staff ? 'Staff' : 'Cliente'}</td>
                  <td>{new Date(u.date_joined).toLocaleString('es-MX')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
