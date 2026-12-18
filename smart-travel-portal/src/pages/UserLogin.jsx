
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowLeft } from 'lucide-react'
import apiRequest from '../services/api'
import '../styles/user-login.css'

function UserLogin() {
  const [view, setView] = useState('login')
  const [isRegister, setIsRegister] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('error')
  const [recoveredName, setRecoveredName] = useState('')

  const navigate = useNavigate()

  const showMessage = (text, type = 'error') => {
    setMessage(text)
    setMessageType(type)
  }

  const getUsers = () => {
    try {
      const users = JSON.parse(
        localStorage.getItem('wanderlustUsers') || '[]'
      )
      return Array.isArray(users) ? users : []
    } catch {
      return null
    }
  }

  // REGISTER AND LOGIN USING DJANGO API
  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    const cleanName = name.trim()
    const cleanEmail = email.trim().toLowerCase()

    if (isRegister) {
      if (cleanName.length < 3) {
        showMessage('Name must contain at least 3 characters.')
        return
      }

      if (password.length < 8) {
        showMessage('Password must contain at least 8 characters.')
        return
      }

      const nameParts = cleanName.split(/\s+/)

      try {
        await apiRequest('/accounts/register/', {
          method: 'POST',
          body: JSON.stringify({
            email: cleanEmail,
            first_name: nameParts[0],
            last_name: nameParts.slice(1).join(' '),
            password,
          }),
        })

        showMessage(
          'Registration successful! Please login.',
          'success'
        )

        setIsRegister(false)
        setName('')
        setEmail(cleanEmail)
        setPassword('')
        setShowPassword(false)

      } catch (error) {
        showMessage(error.message)
      }

      return
    }

    // LOGIN
    try {
      const data = await apiRequest('/accounts/login/', {
        method: 'POST',
        body: JSON.stringify({
          email: cleanEmail,
          password,
        }),
      })

      localStorage.setItem('authToken', data.token)

      const userName = [
        data.user.first_name,
        data.user.last_name,
      ].filter(Boolean).join(' ') || data.user.username

      localStorage.setItem(
        'currentUser',
        JSON.stringify({
          name: userName,
          email: data.user.email,
        })
      )

      window.dispatchEvent(new Event('userLoginChanged'))
      navigate('/')

    } catch (error) {
      showMessage(error.message)
    }
  }

  // FORGOT USERNAME - OLD DEMO ACCOUNTS ONLY
  const handleForgotUsername = (e) => {
    e.preventDefault()

    const cleanEmail = email.trim().toLowerCase()
    const users = getUsers()

    if (!users) {
      showMessage('Unable to access saved user data.')
      return
    }

    const user = users.find(
      item => item.email?.toLowerCase() === cleanEmail
    )

    if (user) {
      setRecoveredName(user.name)
      showMessage('Account found successfully.', 'success')
    } else {
      setRecoveredName('')
      showMessage(
        'Username recovery is currently available only for old demo accounts.'
      )
    }
  }

  // FORGOT PASSWORD - OLD DEMO ACCOUNTS ONLY
  const handleForgotPassword = (e) => {
    e.preventDefault()

    const cleanEmail = email.trim().toLowerCase()
    const users = getUsers()

    if (!users) {
      showMessage('Unable to access saved user data.')
      return
    }

    if (password.length < 8) {
      showMessage('New password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      showMessage('Passwords do not match.')
      return
    }

    const userIndex = users.findIndex(
      item => item.email?.toLowerCase() === cleanEmail
    )

    if (userIndex === -1) {
      showMessage(
        'Password recovery for backend accounts is not available yet.'
      )
      return
    }

    users[userIndex].password = password

    localStorage.setItem(
      'wanderlustUsers',
      JSON.stringify(users)
    )

    showMessage(
      'Demo password updated. You can now login with your new password.',
      'success'
    )

    setPassword('')
    setConfirmPassword('')
    setShowPassword(false)
    setShowConfirmPassword(false)
  }

  const changeView = (nextView) => {
    setView(nextView)
    setMessage('')
    setRecoveredName('')
    setPassword('')
    setConfirmPassword('')
    setShowPassword(false)
    setShowConfirmPassword(false)
  }

  const title = {
    login: 'Welcome Back',
    register: 'Create Account',
    forgotUsername: 'Forgot Username?',
    forgotPassword: 'Reset Password',
  }

  const subtitle = {
    login: 'Login to continue your travel journey.',
    register: 'Join Pravasio and start exploring.',
    forgotUsername: 'Enter your registered email to find your account name.',
    forgotPassword: 'Enter your registered email and choose a new password.',
  }

  return (
    <div className="user-login-page">
      <div className="user-login-card">

        <div className="user-login-icon">✈️</div>

        <h1>{title[view]}</h1>
        <p>{subtitle[view]}</p>

        {message && (
          <div
            className={`user-login-message ${messageType}`}
            role="status"
          >
            {message}
          </div>
        )}

        {view === 'login' || view === 'register' ? (
          <>
            <form onSubmit={handleSubmit}>

              {isRegister && (
                <>
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    id="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    minLength={3}
                    autoComplete="name"
                    required
                  />
                </>
              )}

              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                required
              />

              <label htmlFor="password">Password</label>

              <div className="password-field">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  minLength={isRegister ? 8 : undefined}
                  autoComplete={
                    isRegister ? 'new-password' : 'current-password'
                  }
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              {!isRegister && (
                <div className="user-forgot-links">
                  <button
                    type="button"
                    onClick={() => changeView('forgotUsername')}
                  >
                    Forgot Username?
                  </button>

                  <button
                    type="button"
                    onClick={() => changeView('forgotPassword')}
                  >
                    Forgot Password?
                  </button>
                </div>
              )}

              <button type="submit">
                {isRegister ? 'Create Account' : 'Login'}
              </button>

            </form>

            <p className="user-login-switch">
              {isRegister
                ? 'Already have an account?'
                : "Don't have an account?"}

              <button
                type="button"
                onClick={() => {
                  setIsRegister(!isRegister)
                  setMessage('')
                  setPassword('')
                  setShowPassword(false)
                }}
              >
                {isRegister ? 'Login' : 'Register'}
              </button>
            </p>
          </>
        ) : view === 'forgotUsername' ? (
          <form onSubmit={handleForgotUsername}>
            <label htmlFor="recoveryEmail">Registered Email Address</label>
            <input
              id="recoveryEmail"
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={e => {
                setEmail(e.target.value)
                setRecoveredName('')
              }}
              required
            />

            {recoveredName && (
              <div className="recovered-account">
                <span>Registered Account Name</span>
                <strong>{recoveredName}</strong>
              </div>
            )}

            <button type="submit">Find My Account</button>
          </form>
        ) : (
          <form onSubmit={handleForgotPassword}>
            <label htmlFor="resetEmail">Registered Email Address</label>
            <input
              id="resetEmail"
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />

            <label htmlFor="newPassword">New Password</label>
            <div className="password-field">
              <input
                id="newPassword"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter new password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength={8}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <label htmlFor="confirmPassword">Confirm New Password</label>
            <div className="password-field">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                minLength={8}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <button type="submit">Update Password</button>
          </form>
        )}

        {view !== 'login' && (
          <button
            type="button"
            className="user-recovery-back"
            onClick={() => changeView('login')}
          >
            <ArrowLeft size={16} />
            Back to Login
          </button>
        )}

        <Link to="/login" className="user-login-back">
          Back to Login Options
        </Link>

        {view === 'forgotPassword' && (
          <p className="recovery-demo-note">
            Demo recovery only. Email verification will be added with backend integration.
          </p>
        )}

      </div>
    </div>
  )
}

export default UserLogin
