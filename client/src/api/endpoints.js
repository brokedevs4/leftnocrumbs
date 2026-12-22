import { apiClient, apiRequest } from './client'

export const dealApi = {
  list: (params='') => apiRequest(`/api/deals${params}`),
  get: (id) => apiRequest(`/api/deals/${id}`),
}

export const listingApi = {
  mine: () => apiRequest('/api/listings/mine'),
  create: (body) => apiRequest('/api/listings', { method:'POST', body:JSON.stringify(body) }),
  update: (id, body) => apiRequest(`/api/listings/${id}`, { method:'PATCH', body:JSON.stringify(body) }),
  remove: (id) => apiRequest(`/api/listings/${id}`, { method:'DELETE' }),
}

export const orderApi = {
  create: (body) => apiRequest('/api/orders', { method:'POST', body:JSON.stringify(body) }),
  customer: () => apiRequest('/api/orders/customer'),
  business: () => apiRequest('/api/orders/business'),
  get: (id) => apiRequest(`/api/orders/${id}`),
  status: (id, status) => apiRequest(`/api/orders/${id}/status`, { method:'PATCH', body:JSON.stringify({status}) }),
  cancel: (id) => apiRequest(`/api/orders/${id}/cancel`, { method:'PATCH' }),
  rate: (id, body) => apiRequest(`/api/orders/${id}/rating`, { method:'POST', body:JSON.stringify(body) }),
}

export const customerApi = {
  profile: () => apiRequest('/api/customer/profile'),
  updateProfile: (body) => apiRequest('/api/customer/profile', { method:'PATCH', body:JSON.stringify(body) }),
  favourites: () => apiRequest('/api/customer/favourites'),
  toggleFavourite: (businessId) => apiRequest(`/api/customer/favourites/${businessId}`, { method:'POST' }),
}

export const businessApi = {
  dashboard: () => apiRequest('/api/business/dashboard'),
}

export const notificationApi = {
  list: () => apiRequest('/api/notifications'),
  markRead: (id) => apiRequest(`/api/notifications/${id}`, { method:'PATCH' }),
  markAllRead: () => apiRequest('/api/notifications', { method:'PATCH', body:JSON.stringify({all:true}) }),
}

export const paymentApi = {
  createPaymentIntent: (body) => apiClient.post('/api/payment/create-payment-intent', body).then((res) => res.data),
}

export const orderConfirmationApi = {
  confirm: (body) => apiClient.post('/api/order/confirm', body).then((res) => res.data),
}
