import axios from 'axios'


const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})


export async function getCsrfCookie() {
  await axios.get('/sanctum/csrf-cookie', {
    withCredentials: true,
  })
}


function getXsrfToken() {
  const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : null
}


api.interceptors.request.use((config) => {
  const token = getXsrfToken()
  if (token) {
    config.headers['X-XSRF-TOKEN'] = token
  }
  return config
})


api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)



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

  async create(payload) {
    await getCsrfCookie()
    return api.post('/messages', payload)
  },
}
export default api
