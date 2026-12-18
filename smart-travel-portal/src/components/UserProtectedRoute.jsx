
import { Navigate, Outlet } from 'react-router-dom'

function UserProtectedRoute() {
  const token = localStorage.getItem('authToken')

  let currentUser = null

  try {
    currentUser = JSON.parse(
      localStorage.getItem('currentUser') || 'null'
    )
  } catch {
    currentUser = null
  }

  if (!token || !currentUser) {
    localStorage.removeItem('authToken')
    localStorage.removeItem('currentUser')

    return <Navigate to="/user/login" replace />
  }

  return <Outlet />
}

export default UserProtectedRoute
