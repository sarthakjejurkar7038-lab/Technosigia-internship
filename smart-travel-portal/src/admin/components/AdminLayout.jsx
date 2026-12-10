
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useActivity } from '../context/ActivityContext'
import '../admin.css'

function AdminLayout() {
  const navigate = useNavigate()
  const { activities, addActivity } = useActivity()

  const [search, setSearch] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)

  const handleLogout = () => {
    addActivity('Admin logged out')
    localStorage.removeItem('adminLogin')
    navigate('/admin/login')
  }

  const handleSearch = (e) => {
    const value = e.target.value
    setSearch(value)

    const pages = [
      { keywords: ['dashboard', 'home'], path: '/admin' },
      { keywords: ['destination'], path: '/admin/destinations' },
      { keywords: ['package', 'travel'], path: '/admin/packages' },
      { keywords: ['category', 'categories'], path: '/admin/categories' },
      { keywords: ['user', 'users'], path: '/admin/users' },
      { keywords: ['offer', 'promotion'], path: '/admin/offers' },
      { keywords: ['enquiry', 'enquiries', 'inquiry', 'inquiries'], path: '/admin/enquiries' },
      { keywords: ['setting'], path: '/admin/settings' }
    ]

    const matchedPage = pages.find(page =>
      page.keywords.some(keyword =>
        keyword.includes(value.trim().toLowerCase())
      )
    )

    if (value.trim() && matchedPage) {
      navigate(matchedPage.path)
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
          <NavLink to="/admin/categories">Manage Categories</NavLink>
          <NavLink to="/admin/users">Manage Users</NavLink>
          <NavLink to="/admin/offers">Manage Offers</NavLink>
          <NavLink to="/admin/enquiries">Manage Enquiries</NavLink>
          <NavLink to="/admin/settings">Settings</NavLink>
        </nav>

        <button
          className="sidebar-logout"
          onClick={handleLogout}
        >
          Logout
        </button>
      </aside>

      <div className="admin-main">

        <header className="admin-topbar">
          <div className="topbar-left">
            <h3>Admin Dashboard</h3>
          </div>

          <div className="topbar-right">

            <input
              type="text"
              className="admin-search"
              placeholder="Search admin pages..."
              value={search}
              onChange={handleSearch}
            />

            <div className="notification-container">
              <button
                className="notification-button"
                onClick={() =>
                  setShowNotifications(prev => !prev)
                }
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

            <div className="admin-profile">
              <span>👤</span>
              <div>
                <strong>Admin</strong>
                <small>Administrator</small>
              </div>
            </div>

            <button
              className="topbar-logout"
              onClick={handleLogout}
            >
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
