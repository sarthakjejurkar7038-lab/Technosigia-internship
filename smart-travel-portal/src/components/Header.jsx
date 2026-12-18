
import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import {
  UserRound,
  User,
  Heart,
  LogOut,
  ChevronDown,
  ClipboardList
} from 'lucide-react'
import apiRequest from '../services/api'
import '../styles/header.css'

function Header() {
  const [open, setOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)

  const accountRef = useRef(null)
  const navigate = useNavigate()

  const closeMenu = () => {
    setOpen(false)
    setAccountOpen(false)
  }

  useEffect(() => {
    const updateUser = () => {
      try {
        const user = JSON.parse(
          localStorage.getItem('currentUser') || 'null'
        )
        setCurrentUser(user)
      } catch {
        setCurrentUser(null)
      }
    }

    updateUser()

    window.addEventListener('userLoginChanged', updateUser)

    return () => {
      window.removeEventListener('userLoginChanged', updateUser)
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setAccountOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // USER LOGOUT
  const handleLogout = () => {
    const token = localStorage.getItem('authToken')

    const logoutRequest = token
      ? apiRequest('/accounts/logout/', {
          method: 'POST',
          headers: {
            Authorization: `Token ${token}`,
          },
        })
      : Promise.resolve()

    localStorage.removeItem('authToken')
    localStorage.removeItem('currentUser')

    setCurrentUser(null)
    closeMenu()

    window.dispatchEvent(
      new Event('userLoginChanged')
    )

    navigate('/user/login', { replace: true })

    logoutRequest.catch(error => {
      console.error('Logout API error:', error)
    })
  }

  const initial =
    currentUser?.name?.trim()?.charAt(0)?.toUpperCase() || 'U'

  return (
    <header className="header">
      <div className="container header-inner">

        {/* Pravasio Logo */}
        <Link to="/" className="logo" onClick={closeMenu}>
          <img
            src="/images/pravasio-logo.png"
            alt="Pravasio"
          />
        </Link>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="menu-btn"
          onClick={() => {
            setOpen(!open)
            setAccountOpen(false)
          }}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? 'Close' : 'Menu'}
        </button>

        {/* Navigation */}
        <nav className={open ? 'nav open' : 'nav'}>

          <NavLink to="/" end onClick={closeMenu}>
            Home
          </NavLink>

          <NavLink to="/destinations" onClick={closeMenu}>
            Destinations
          </NavLink>

          <NavLink to="/packages" onClick={closeMenu}>
            Packages
          </NavLink>

          {/* Offers Navigation */}
          <NavLink to="/offers" onClick={closeMenu}>
            Offers
          </NavLink>

          <NavLink to="/favorites" onClick={closeMenu}>
            Favorites
          </NavLink>

          <NavLink to="/about" onClick={closeMenu}>
            About
          </NavLink>

          <NavLink to="/contact" onClick={closeMenu}>
            Contact
          </NavLink>

          {/* User Account */}
          {currentUser ? (
            <div className="header-account" ref={accountRef}>

              <button
                type="button"
                className="header-account-btn"
                onClick={() => setAccountOpen(!accountOpen)}
                aria-expanded={accountOpen}
              >
                <span className="header-account-avatar">
                  {initial}
                </span>

                <span className="header-account-name">
                  {currentUser.name}
                </span>

                <ChevronDown
                  size={16}
                  className={
                    accountOpen
                      ? 'account-chevron open'
                      : 'account-chevron'
                  }
                />
              </button>

              {accountOpen && (
                <div className="header-account-dropdown">

                  <div className="account-dropdown-heading">
                    <strong>{currentUser.name}</strong>
                    <span>{currentUser.email}</span>
                  </div>

                  <Link to="/profile" onClick={closeMenu}>
                    <UserRound size={17} />
                    My Profile
                  </Link>

                  <Link to="/my-bookings" onClick={closeMenu}>
                    <ClipboardList size={17} />
                    My Bookings
                  </Link>

                  <Link to="/favorites" onClick={closeMenu}>
                    <Heart size={17} />
                    My Favorites
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                  >
                    <LogOut size={17} />
                    Logout
                  </button>

                </div>
              )}

            </div>
          ) : (
            <NavLink
              to="/login"
              className="header-login-link"
              onClick={closeMenu}
            >
              <User size={17} />
              Login
            </NavLink>
          )}

        </nav>
      </div>
    </header>
  )
}

export default Header
