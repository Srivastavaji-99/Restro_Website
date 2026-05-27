const API_BASE = '/api'

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || 'Request failed')
  }
  return data
}

export const api = {
  getSite: () => request('/site'),
  getMenu: () => request('/menu'),
  getMenuCategories: () => request('/menu/categories'),
  addMenuItem: (body) => request('/menu', { method: 'POST', body: JSON.stringify(body) }),
  createOrder: (body) => request('/orders', { method: 'POST', body: JSON.stringify(body) }),
  createBooking: (body) => request('/bookings', { method: 'POST', body: JSON.stringify(body) }),
  createContact: (body) => request('/contact', { method: 'POST', body: JSON.stringify(body) }),
  createServiceRequest: (body) =>
    request('/service-request', { method: 'POST', body: JSON.stringify(body) }),
}
