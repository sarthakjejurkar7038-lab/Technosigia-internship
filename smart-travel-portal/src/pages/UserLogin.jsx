
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import '../styles/user-login.css'

function UserLogin() {
  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    setMessage('')

    const users = JSON.parse(
      localStorage.getItem('wanderlustUsers') || '[]'
    )

    if (isRegister) {
      const exists = users.some(user => user.email === email)

      if (exists) {
        setMessage('This email is already registered.')
        return
      }

      users.push({ name, email, password })
      localStorage.setItem('wanderlustUsers', JSON.stringify(users))
      setMessage('Registration successful! Please login.')
      setIsRegister(false)
      setName('')
      setPassword('')
      return
    }

    const user = users.find(
      user => user.email === email && user.password === password
    )

    if (user) {
     localStorage.setItem('currentUser', JSON.stringify({
  name: user.name,
  email: user.email
}))

window.dispatchEvent(new Event('userLoginChanged'))
navigate('/')
    } else {
      setMessage('Invalid email or password.')
    }
  }

  return (
    <div className="user-login-page">
      <div className="user-login-card">
        <div className="user-login-icon">✈️</div>

        <h1>{isRegister ? 'Create Account' : 'Welcome Back'}</h1>
        <p>
          {isRegister
            ? 'Join WanderLust and start exploring.'
            : 'Login to continue your travel journey.'}
        </p>

        {message && <div className="user-login-message">{message}</div>}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </>
          )}

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
          />

          <button type="submit">
            {isRegister ? 'Create Account' : 'Login'}
          </button>
        </form>

        <p className="user-login-switch">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister)
              setMessage('')
            }}
          >
            {isRegister ? 'Login' : 'Register'}
          </button>
        </p>

        <Link to="/login" className="user-login-back">
          Back to Login Options
        </Link>
      </div>
    </div>
  )
}

export default UserLogin
