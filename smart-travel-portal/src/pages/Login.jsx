
import { Link } from 'react-router-dom'
import '../styles/login.css'

function Login() {
  return (
    <div className="login-selection-page">
      <div className="login-selection-card">
        <h1>Welcome to WanderLust</h1>
        <p>Please select your login type</p>

        <div className="login-options">
          <Link to="/user/login" className="login-option">
            <span>👤</span>
            <h2>User Login</h2>
            <p>Login or create your account</p>
          </Link>

          <Link to="/admin/login" className="login-option">
            <span>🛡️</span>
            <h2>Admin Login</h2>
            <p>Access admin dashboard</p>
          </Link>
        </div>

        <Link to="/" className="back-home">
          Back to Home
        </Link>
      </div>
    </div>
  )
}

export default Login
