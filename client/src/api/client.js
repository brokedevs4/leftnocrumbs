import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || ''

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('lnc_token') || localStorage.getItem('token')
  if (token) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message
      || error.response?.data?.error
      || (typeof error.response?.data === 'string' ? error.response.data : '')
      || error.message
      || 'Request failed.'
    const formattedError = new Error(message)
    formattedError.status = error.response?.status
    return Promise.reject(formattedError)
  },
)

export async function apiRequest(path, options = {}) {
  const { strict = false, ...fetchOptions } = options
  const token = localStorage.getItem('lnc_token') || localStorage.getItem('token')
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...fetchOptions,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...fetchOptions.headers,
      },
    })
  } catch (error) {
    if (strict) {
      throw new Error('Unable to connect to the server. Please make sure the backend is running.')
    }
    console.info(`API offline, using mock fallback for ${path}`)
    return null
  }

  const contentType = response.headers.get('content-type') || ''
  const payload = contentType.includes('application/json')
    ? await response.json().catch(() => null)
    : await response.text()

  if (!response.ok) {
    const message = typeof payload === 'string'
      ? payload
      : payload?.message || payload?.error
    const error = new Error(message || `Request failed: ${response.status}`)
    error.status = response.status
    throw error
  }
  return payload
}

export const authApi = {
  login: (body) => apiRequest('/api/auth/login', { method: 'POST', body: JSON.stringify(body), strict: true }),
  register: (body) => apiRequest('/api/auth/register', { method: 'POST', body: JSON.stringify(body), strict: true }),
  customerRegister: (body) => apiRequest('/api/auth/customer/register', { method: 'POST', body: JSON.stringify(body), strict: true }),
  businessRegister: (body) => apiRequest('/api/auth/business/register', { method: 'POST', body: JSON.stringify(body), strict: true }),
  me: () => apiRequest('/api/auth/me', { strict: true }),
  forgotPassword: (body) => apiRequest('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify(body), strict: true }),
}
