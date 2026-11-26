import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api.js'
import { useAuth } from '../AuthContext.jsx'

const money = (n) => Number(n).toLocaleString('es-MX', { style: 'currency', currency: 'USD', currencyDisplay: 'narrowSymbol' })

export default function Catalog() {
  const { user } = useAuth()
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [active, setActive] = useState('all')
  const [prices, setPrices] = useState({})
  const [error, setError] = useState('')

  useEffect(() => {
    api.categories().then(setCategories).catch((e) => setError(e.message))
  }, [])

  useEffect(() => {
    if (!user) return
    api.products().then(setProducts).catch((e) => setError(e.message))
  }, [user])

  const visible = useMemo(
    () => (active === 'all' ? products : products.filter((p) => p.category === active)),
    [products, active],
  )

  const calc = async (id) => {
    try {
      const result = await api.finalPrice(id)
      setPrices((prev) => ({ ...prev, [id]: result }))
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <>
      <div className="page-head">
        <h2>Catálogo TechVault</h2>
        <p className="muted">
          Categorías públicas (<code>/products/categories/</code>) · productos protegidos con JWT (
          <code>/products/products/</code>)
        </p>
      </div>
      {error && <div className="alert alert-error">{error}</div>}

      <div className="chips">
        <button className={`chip ${active === 'all' ? 'chip-on' : ''}`} onClick={() => setActive('all')}>
          Todas
        </button>
        {categories.map((c) => (
          <button key={c.id} className={`chip ${active === c.id ? 'chip-on' : ''}`} onClick={() => setActive(c.id)}>
            {c.name}
          </button>
        ))}
      </div>

      {!user ? (
        <div className="card alert">
          Los productos requieren autenticación JWT. <Link to="/login">Inicia sesión</Link> o{' '}
          <Link to="/registro">regístrate</Link> para verlos.
        </div>
      ) : (
        <div className="grid-products">
          {visible.map((p) => (
            <article key={p.id} className="card product">
              <span className="arch-tag">{p.category_name}</span>
              <h3>{p.name}</h3>
              <p className="muted small">{p.description}</p>
              <div className="price-row">
                <strong>{money(p.price)}</strong>
                <button className="btn btn-ghost btn-sm" onClick={() => calc(p.id)}>
                  Precio final
                </button>
              </div>
              {prices[p.id] && (
                <div className="final-price">
                  {prices[p.id].strategy}: <strong>{money(prices[p.id].final_price_with_discount)}</strong>
                </div>
              )}
            </article>
          ))}
          {visible.length === 0 && <p className="muted">No hay productos en esta categoría.</p>}
        </div>
      )}
    </>
  )
}
