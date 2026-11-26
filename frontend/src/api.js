// Cliente HTTP de TechVault.
// IMPORTANTE: el código de React se ejecuta en el NAVEGADOR del usuario (en el host),
// no dentro del contenedor. Por eso la URL de la API es http://localhost:8000
// (puerto publicado por Docker) y NO http://backend:8000 (ese nombre solo existe
// dentro de la red interna de Docker).
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000').replace(/\/$/, '')

const TOKENS_KEY = 'techvault_tokens'

export const tokenStore = {
  get() {
    try {
      return JSON.parse(localStorage.getItem(TOKENS_KEY)) || null
    } catch {
      return null
    }
  },
  set(tokens) {
    try {
      localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens))
    } catch {
      /* almacenamiento no disponible */
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKENS_KEY)
    } catch {
      /* almacenamiento no disponible */
    }
  },
}

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message)
    this.status = status
    this.data = data
  }
}

// Convierte los errores de DRF ({campo: ["msg"]}) en un texto legible.
export function formatErrors(data) {
  if (!data) return 'Error desconocido'
  if (typeof data === 'string') return data
  if (data.detail) return data.detail
  return Object.entries(data)
    .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(' ') : msgs}`)
    .join(' · ')
}

async function refreshAccessToken() {
  const tokens = tokenStore.get()
  if (!tokens?.refresh) return false
  const res = await fetch(`${API_URL}/api/v1/auth/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh: tokens.refresh }),
  })
  if (!res.ok) {
    tokenStore.clear()
    return false
  }
  const data = await res.json()
  tokenStore.set({ ...tokens, access: data.access, refresh: data.refresh || tokens.refresh })
  return true
}

export async function apiFetch(path, { method = 'GET', body, auth = true, retry = true } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const tokens = tokenStore.get()
  if (auth && tokens?.access) headers.Authorization = `Bearer ${tokens.access}`

  let res
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(`No se pudo conectar con la API en ${API_URL}. ¿Está corriendo el contenedor backend?`, 0, null)
  }

  // Access token vencido (15 min): se intenta renovar con el refresh token una sola vez.
  if (res.status === 401 && auth && retry && tokens?.refresh) {
    if (await refreshAccessToken()) return apiFetch(path, { method, body, auth, retry: false })
  }

  const text = await res.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = text
  }
  if (!res.ok) throw new ApiError(formatErrors(data), res.status, data)
  return data
}

export const api = {
  health: () => apiFetch('/api/v1/health/', { auth: false }),
  login: (identifier, password) =>
    apiFetch('/api/v1/auth/token/', {
      method: 'POST',
      auth: false,
      body: identifier.includes('@') ? { email: identifier, password } : { username: identifier, password },
    }),
  register: (payload) => apiFetch('/api/v1/auth/register/', { method: 'POST', auth: false, body: payload }),
  me: () => apiFetch('/api/v1/auth/me/'),
  users: () => apiFetch('/api/v1/users/'),
  categories: () => apiFetch('/products/categories/', { auth: false }),
  products: () => apiFetch('/products/products/'),
  finalPrice: (id) => apiFetch(`/products/precio-final/${id}/`),
}
