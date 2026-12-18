
const API_BASE_URL = 'https://pravasio-backend.onrender.com/api'

async function apiRequest(endpoint, options = {}) {
  const isAdminRequest = options.isAdmin === true

  const token = isAdminRequest
    ? localStorage.getItem('adminToken')
    : localStorage.getItem('authToken')

  const headers = {
    ...options.headers,
  }

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }

  if (token) {
    headers['Authorization'] = `Token ${token}`
  }

  const { isAdmin, ...fetchOptions } = options

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  })

  if (response.status === 204) {
    return null
  }

  const data = await response.json()

  if (!response.ok) {
    const errorMessage =
      data.detail ||
      data.error ||
      Object.values(data).flat().join(' ') ||
      'Something went wrong'

    throw new Error(errorMessage)
  }

  return data
}

export default apiRequest
