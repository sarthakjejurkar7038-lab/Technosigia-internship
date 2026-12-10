
import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import '../styles/header.css'

function Header() {
  const [open, setOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const navigate = useNavigate()

  const closeMenu = () => setOpen(false)

  useEffect(() => {
    const updateUser = () => {
      const user = localStorage.getItem('currentUser')
      setCurrentUser(user ? JSON.parse(user) : null)
    }

    updateUser()

    window.addEventListener('userLoginChanged', updateUser)

    return () => {
      window.removeEventListener('userLoginChanged', updateUser)
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('currentUser')
    setCurrentUser(null)
    closeMenu()
    navigate('/')
  }

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="logo" onClick={closeMenu}>
          Wander<span>Lust</span>
        </Link>

        <button
          className="menu-btn"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? 'Close' : 'Menu'}
        </button>

        <nav className={open ? 'nav open' : 'nav'}>
          <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
          <NavLink to="/destinations" onClick={closeMenu}>Destinations</NavLink>
          <NavLink to="/packages" onClick={closeMenu}>Packages</NavLink>
          <NavLink to="/favorites" onClick={closeMenu}>Favorites</NavLink>
          <NavLink to="/about" onClick={closeMenu}>About</NavLink>
          <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>

          {currentUser ? (
            <>
              <span className="header-user-name">
                Hi, {currentUser.name}
              </span>
              <button
                className="header-logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <NavLink to="/login" onClick={closeMenu}>Login</NavLink>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Header
