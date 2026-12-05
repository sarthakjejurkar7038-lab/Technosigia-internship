
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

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
    <div className="admin-login-page">
      <form className="admin-login-card" onSubmit={handleLogin}>
        <div className="login-icon">✈️</div>

        <h2>Admin Login</h2>
        <p>Sign in to manage your travel portal.</p>

        {error && <div className="login-error">{error}</div>}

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

        <button type="submit" className="login-button">
          Login
        </button>

        <small>Demo: admin@gmail.com / admin123</small>
      </form>
    </div>
  )
}

export default AdminLogin
