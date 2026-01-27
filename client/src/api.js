import axios from 'axios'

const DEFAULT_BASE = 'http://localhost:4000'
let BASE = import.meta.env.VITE_API_URL || DEFAULT_BASE
// ensure no trailing slash
BASE = BASE.replace(/\/$/, '')

const api = axios.create({ baseURL: BASE })

// helpful during development
if (import.meta.env.DEV) {
  console.log('[api] baseURL =', api.defaults.baseURL)
}

api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

export default api
