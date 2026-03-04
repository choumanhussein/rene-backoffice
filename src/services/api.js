import axios from 'axios'

// Toutes les requêtes passent par le proxy Vite (même origine → pas de CORS)
const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

/**
 * Récupère le CSRF token de Sanctum avant chaque POST/PUT/DELETE.
 */
export async function getCsrfCookie() {
  await axios.get('/sanctum/csrf-cookie', {
    withCredentials: true,
  })
}

/**
 * Extrait le XSRF-TOKEN depuis les cookies du navigateur.
 */
function getXsrfToken() {
  const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : null
}

// Injecte automatiquement le XSRF-TOKEN sur chaque requête
api.interceptors.request.use((config) => {
  const token = getXsrfToken()
  if (token) {
    config.headers['X-XSRF-TOKEN'] = token
  }
  return config
})

// Redirige vers /login si 401 (session expirée)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ─── Auth ───────────────────────────────────────────────────────────────────

export const authApi = {
  async login(email, password) {
    await getCsrfCookie()
    return api.post('/auth/login', { email, password })
  },

  async logout() {
    return api.post('/auth/logout')
  },

  async me() {
    return api.get('/user')
  },
}

// ─── Customers ───────────────────────────────────────────────────────────────

export const customersApi = {
  async list(page = 1) {
    return api.get('/customers', { params: { page } })
  },
}

// ─── Products ────────────────────────────────────────────────────────────────

export const productsApi = {
  async list(page = 1) {
    return api.get('/products', { params: { page } })
  },
}

// ─── Sales ───────────────────────────────────────────────────────────────────

export const salesApi = {
  async list(page = 1) {
    return api.get('/sales', { params: { page } })
  },
}

// ─── Groups ─────────────────────────────────────────────────────────────────

export const groupsApi = {
  async list(page = 1) {
    return api.get('/groups', { params: { page } })
  },
}
// ─── Messages ────────────────────────────────────────────────────────────────

export const messagesApi = {
  async list(page = 1) {
    return api.get('/messages', { params: { page } })
  },
}
export default api
