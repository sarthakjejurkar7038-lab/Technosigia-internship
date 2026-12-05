
import { Navigate, Outlet } from 'react-router-dom'

function ProtectedRoute() {
  const isLoggedIn = localStorage.getItem('adminLogin') === 'true'

  return isLoggedIn ? <Outlet /> : <Navigate to="/admin/login" replace />
}

export default ProtectedRoute
