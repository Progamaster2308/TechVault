import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'
import { API_URL } from '../api.js'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand">
          <img src="/favicon.svg" alt="" width="30" height="30" />
          <span>
            Tech<strong>Vault</strong>
          </span>
        </NavLink>
        <nav className="nav-links">
          <NavLink to="/" end>
            Inicio
          </NavLink>
          <NavLink to="/catalogo">Catálogo</NavLink>
          {user && <NavLink to="/perfil">Mi perfil</NavLink>}
          {user?.is_staff && <NavLink to="/usuarios">Usuarios</NavLink>}
          <a href={`${API_URL}/swagger/`} target="_blank" rel="noreferrer">
            API ↗
          </a>
        </nav>
        <div className="nav-actions">
          {user ? (
            <>
              <span className="user-pill" title={user.email}>
                <span className="dot" /> {user.username}
                {user.is_staff && <em>staff</em>}
              </span>
              <button className="btn btn-ghost" onClick={handleLogout}>
                Salir
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="btn btn-ghost">
                Iniciar sesión
              </NavLink>
              <NavLink to="/registro" className="btn btn-primary">
                Registrarse
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
