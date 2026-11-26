import { useEffect, useState } from 'react'
import { api, API_URL } from '../api.js'

// Tarjeta que consulta /api/v1/health/ para comprobar Frontend → Backend → MySQL.
export default function ApiStatus() {
  const [state, setState] = useState({ loading: true })

  const check = () => {
    setState({ loading: true })
    api
      .health()
      .then((data) => setState({ data }))
      .catch((error) => setState({ error: error.message }))
  }

  useEffect(check, [])

  const ok = state.data?.database?.connected
  return (
    <section className="card status-card">
      <div className="status-head">
        <h3>Estado del sistema</h3>
        <button className="btn btn-ghost btn-sm" onClick={check}>
          Reintentar
        </button>
      </div>
      {state.loading && <p className="muted">Consultando {API_URL}/api/v1/health/ …</p>}
      {state.error && <p className="alert alert-error">{state.error}</p>}
      {state.data && (
        <>
          <ul className="status-list">
            <li>
              <span className="badge ok">●</span> Frontend React (Vite) · <code>localhost:5173</code>
            </li>
            <li>
              <span className="badge ok">●</span> Backend Django · <code>{API_URL}</code>
            </li>
            <li>
              <span className={`badge ${ok ? 'ok' : 'bad'}`}>●</span> MySQL {state.data.database.version || ''} ·{' '}
              <code>
                {state.data.database.host}/{state.data.database.name}
              </code>
            </li>
          </ul>
          {state.data.stats && (
            <div className="stats">
              <div>
                <strong>{state.data.stats.users}</strong>
                <span>usuarios en MySQL</span>
              </div>
              <div>
                <strong>{state.data.stats.products}</strong>
                <span>productos</span>
              </div>
              <div>
                <strong>{state.data.stats.categories}</strong>
                <span>categorías</span>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  )
}
