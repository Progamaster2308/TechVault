import { Link } from 'react-router-dom'
import ApiStatus from '../components/ApiStatus.jsx'
import { useAuth } from '../AuthContext.jsx'

export default function Home() {
  const { user } = useAuth()
  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Sistema de Gestión y Tienda Tecnológica</p>
          <h1>
            Hardware y tecnología, <span className="accent">orquestados con Docker</span>
          </h1>
          <p className="lead">
            Frontend en React, API en Django REST Framework con autenticación JWT y base de datos MySQL, cada uno en su
            propio contenedor y comunicados por una red interna privada.
          </p>
          <div className="hero-actions">
            {user ? (
              <>
                <Link to="/catalogo" className="btn btn-primary">
                  Ver catálogo
                </Link>
                <Link to="/perfil" className="btn btn-ghost">
                  Mi perfil
                </Link>
              </>
            ) : (
              <>
                <Link to="/registro" className="btn btn-primary">
                  Crear cuenta
                </Link>
                <Link to="/login" className="btn btn-ghost">
                  Ya tengo cuenta
                </Link>
              </>
            )}
          </div>
        </div>
        <ApiStatus />
      </section>

      <section className="arch">
        <div className="arch-node">
          <span className="arch-tag">frontend</span>
          <strong>React + Vite</strong>
          <code>0.0.0.0:5173</code>
        </div>
        <div className="arch-arrow">HTTP + JWT →</div>
        <div className="arch-node">
          <span className="arch-tag">backend</span>
          <strong>Django + DRF</strong>
          <code>0.0.0.0:8000</code>
        </div>
        <div className="arch-arrow">mysqlclient →</div>
        <div className="arch-node">
          <span className="arch-tag">db</span>
          <strong>MySQL 8</strong>
          <code>db:3306 · volumen</code>
        </div>
      </section>

      <section className="grid-3">
        <div className="card feature">
          <h3>🔐 Autenticación JWT</h3>
          <p>Access token de 15 minutos y refresh token de 7 días con SimpleJWT. Login por username o email.</p>
        </div>
        <div className="card feature">
          <h3>👤 Usuarios extendidos</h3>
          <p>
            Campos extra <code>telefono</code> y <code>matricula</code>; la contraseña es <em>write-only</em> y nunca se
            expone.
          </p>
        </div>
        <div className="card feature">
          <h3>💲 Precio dinámico</h3>
          <p>Patrones Strategy + Facade: 10% de descuento automático en la categoría Electrónica.</p>
        </div>
      </section>
    </>
  )
}
