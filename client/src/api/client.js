const API_URL = import.meta.env.VITE_API_URL || ''

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('lnc_token')
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    })
  } catch (error) {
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
    throw new Error(message || `Request failed: ${response.status}`)
  }
  return payload
}

export const authApi = {
  login: (body) => apiRequest('/api/auth/login', { method:'POST', body:JSON.stringify(body) }),
  customerRegister: (body) => apiRequest('/api/auth/customer/register', { method:'POST', body:JSON.stringify(body) }),
  businessRegister: (body) => apiRequest('/api/auth/business/register', { method:'POST', body:JSON.stringify(body) }),
  me: () => apiRequest('/api/auth/me'),
  forgotPassword: (body) => apiRequest('/api/auth/forgot-password', { method:'POST', body:JSON.stringify(body) }),
}
