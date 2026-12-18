
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useActivity } from '../context/ActivityContext'
import '../admin.css'

function AdminLayout() {
  const navigate = useNavigate()
  const { activities, addActivity } = useActivity()

  const [search, setSearch] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)

  const [adminName, setAdminName] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('adminSettings'))
      return saved?.adminName || 'Admin'
    } catch {
      return 'Admin'
    }
  })

  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('adminSettings'))
      return saved?.notifications ?? true
    } catch {
      return true
    }
  })

  useEffect(() => {
    const updateAdminSettings = () => {
      try {
        const saved = JSON.parse(localStorage.getItem('adminSettings'))

        setAdminName(saved?.adminName || 'Admin')
        setNotificationsEnabled(saved?.notifications ?? true)

        if (saved?.notifications === false) {
          setShowNotifications(false)
        }
      } catch {
        setAdminName('Admin')
        setNotificationsEnabled(true)
      }
    }

    window.addEventListener('adminSettingsUpdated', updateAdminSettings)

    return () => {
      window.removeEventListener('adminSettingsUpdated', updateAdminSettings)
    }
  }, [])

  const pages = [
    { keywords: ['dashboard', 'home'], path: '/admin' },
    { keywords: ['destination', 'destinations'], path: '/admin/destinations' },
    { keywords: ['package', 'packages', 'travel'], path: '/admin/packages' },
    { keywords: ['booking', 'bookings', 'reservation'], path: '/admin/bookings' },
    { keywords: ['review', 'reviews', 'rating'], path: '/admin/reviews' },
    { keywords: ['category', 'categories'], path: '/admin/categories' },
    { keywords: ['user', 'users'], path: '/admin/users' },
    { keywords: ['offer', 'offers', 'promotion'], path: '/admin/offers' },
    { keywords: ['enquiry', 'enquiries', 'inquiry', 'inquiries'], path: '/admin/enquiries' },
    { keywords: ['setting', 'settings'], path: '/admin/settings' }
  ]

  const handleLogout = () => {
    addActivity('Admin logged out')
    localStorage.removeItem('adminLogin')
    navigate('/admin/login')
  }

  const handleSearch = (e) => {
    setSearch(e.target.value)
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()

    const value = search.trim().toLowerCase()

    if (!value) return

    const matchedPage = pages.find(page =>
      page.keywords.some(keyword => keyword === value)
    )

    if (matchedPage) {
      navigate(matchedPage.path)
      setSearch('')
    }
  }

  return (
    <div className="admin-layout">

      <aside className="admin-sidebar">
        <h2>Admin Panel</h2>

        <nav>
          <NavLink to="/admin" end>Dashboard</NavLink>
          <NavLink to="/admin/destinations">Manage Destinations</NavLink>
          <NavLink to="/admin/packages">Manage Travel Packages</NavLink>
          <NavLink to="/admin/bookings">Manage Bookings</NavLink>
          <NavLink to="/admin/reviews">Manage Reviews</NavLink>
          <NavLink to="/admin/categories">Manage Categories</NavLink>
          <NavLink to="/admin/users">Manage Users</NavLink>
          <NavLink to="/admin/offers">Manage Offers</NavLink>
          <NavLink to="/admin/enquiries">Manage Enquiries</NavLink>
          <NavLink to="/admin/settings">Settings</NavLink>
        </nav>

        <button className="sidebar-logout" onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <div className="admin-main">

        <header className="admin-topbar">

          <div className="topbar-left">
            <h3>Admin Dashboard</h3>
          </div>

          <div className="topbar-right">

            <form onSubmit={handleSearchSubmit}>
              <input
                type="text"
                className="admin-search"
                placeholder="Search admin pages..."
                value={search}
                onChange={handleSearch}
              />
            </form>

            {notificationsEnabled && (
              <div className="notification-container">

                <button
                  className="notification-button"
                  onClick={() => setShowNotifications(prev => !prev)}
                  title="Notifications"
                >
                  🔔

                  {activities.length > 0 && (
                    <span className="notification-count">
                      {activities.length}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="notification-dropdown">
                    <h4>Recent Notifications</h4>

                    {activities.length > 0 ? (
                      activities.slice(0, 5).map(activity => (
                        <div
                          className="notification-item"
                          key={activity.id}
                        >
                          <p>{activity.message}</p>
                          <small>{activity.date}</small>
                        </div>
                      ))
                    ) : (
                      <p>No notifications available.</p>
                    )}
                  </div>
                )}

              </div>
            )}

            <div className="admin-profile">
              <span>👤</span>

              <div>
                <strong>{adminName}</strong>
                <small>Administrator</small>
              </div>
            </div>

            <button className="topbar-logout" onClick={handleLogout}>
              Logout
            </button>

          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>

      </div>
    </div>
  )
}

export default AdminLayout
