
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import apiRequest from '../../services/api'
import '../../styles/admin-login.css'

function AdminLogin() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await apiRequest('/accounts/login/', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim(),
          password
        })
      })

      if (!data.user?.is_staff) {
        setError('Access denied. Admin account required.')
        setLoading(false)
        return
      }

      localStorage.setItem('adminToken', data.token)
      localStorage.setItem('adminLogin', 'true')
      localStorage.setItem('adminUser', JSON.stringify(data.user))

      navigate('/admin')
    } catch (err) {
      setError(err.message || 'Invalid admin credentials.')
    } finally {
      setLoading(false)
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
          Sign in to manage your Pravasio platform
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

          <button type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div className="admin-login-footer">
          <span>🔒</span> Authorized administrators only
        </div>
      </div>
    </div>
  )
}

export default AdminLogin
