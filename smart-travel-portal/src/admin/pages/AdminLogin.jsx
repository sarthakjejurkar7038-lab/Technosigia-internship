
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../../styles/admin-login.css'

function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleLogin = (e) => {
    e.preventDefault()

    if (
      email === 'admin@gmail.com' &&
      password === 'admin123'
    ) {
      localStorage.setItem('adminLogin', 'true')
      navigate('/admin')
    } else {
      setError('Invalid email or password.')
    }
  }

  return (
    <div className="professional-admin-login">
      <div className="admin-login-panel">
        <Link to="/login" className="admin-back-link">
          ← Back to Login Options
        </Link>

        <div className="admin-brand-icon">✈️</div>

        <h1>Admin Portal</h1>
        <p className="admin-login-subtitle">
          Sign in to manage your WanderLust platform
        </p>

        <div className="admin-login-divider"></div>

        <form onSubmit={handleLogin}>
          {error && <div className="admin-login-error">{error}</div>}

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          <button type="submit">Sign In to Dashboard</button>
        </form>

        <div className="admin-login-footer">
          <span>🔒</span> Authorized administrators only
        </div>
      </div>
    </div>
  )
}

export default AdminLogin
