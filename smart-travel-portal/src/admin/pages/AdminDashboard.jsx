
import '../../admin/admin.css'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import destinationsData from '../../data/destinations.json'
import packagesData from '../../data/packages.json'
import { useActivity } from '../context/ActivityContext'

const defaultCategories = [
  { id: 1, name: 'Heritage' },
  { id: 2, name: 'Beach' },
  { id: 3, name: 'Nature' }
]

const defaultOffers = [
  {
    id: 1,
    title: 'New Year Special',
    discount: 20,
    validity: '2027-01-31',
    active: true
  },
  {
    id: 2,
    title: 'Winter Holiday Offer',
    discount: 15,
    validity: '2027-02-28',
    active: true
  },
  {
    id: 3,
    title: 'Summer Travel Deal',
    discount: 10,
    validity: '2026-06-30',
    active: false
  }
]

const getStoredData = (key, fallback = []) => {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : fallback
  } catch {
    return fallback
  }
}

function AdminDashboard() {
  const navigate = useNavigate()
  const { activities } = useActivity()

  const [allDestinations, setAllDestinations] = useState([])
  const [allPackages, setAllPackages] = useState([])
  const [allCategories, setAllCategories] = useState([])
  const [allUsers, setAllUsers] = useState([])
  const [allOffers, setAllOffers] = useState([])

  const loadDashboardData = () => {
    setAllDestinations(
      getStoredData('adminDestinations', destinationsData)
    )

    const packages = getStoredData('adminPackages', packagesData)

    setAllPackages(
      packages.map(item => ({
        ...item,
        available: item.available !== false
      }))
    )

    setAllCategories(
      getStoredData('adminCategories', defaultCategories)
    )

    // LOAD ACTUAL REGISTERED USERS
    const registeredUsers = getStoredData('wanderlustUsers', [])
    const adminStatuses = getStoredData('adminUsers', [])

    const updatedUsers = registeredUsers.map((user, index) => {
      const savedStatus = adminStatuses.find(
        item =>
          item.email?.toLowerCase() === user.email?.toLowerCase()
      )

      return {
        id: user.email || index,
        name: user.name || 'N/A',
        email: user.email || 'N/A',
        registered: user.registered || user.createdAt || 'N/A',
        active: savedStatus ? savedStatus.active !== false : true
      }
    })

    setAllUsers(updatedUsers)

    setAllOffers(
      getStoredData('adminOffers', defaultOffers)
    )
  }

  useEffect(() => {
    loadDashboardData()

    const handleStorageChange = () => {
      loadDashboardData()
    }

    window.addEventListener('storage', handleStorageChange)
    window.addEventListener('userLoginChanged', handleStorageChange)

    return () => {
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('userLoginChanged', handleStorageChange)
    }
  }, [])

  const today = new Date().toISOString().split('T')[0]

  const activePackages = allPackages.filter(
    item => item.available !== false
  ).length

  const unavailablePackages = allPackages.filter(
    item => item.available === false
  ).length

  const activeOffers = allOffers.filter(
    offer => offer.active && offer.validity >= today
  ).length

  const dashboardStats = [
    {
      title: 'Total Destinations',
      value: allDestinations.length,
      icon: '🌍',
      color: 'blue',
      detail: 'Available destinations'
    },
    {
      title: 'Total Travel Packages',
      value: allPackages.length,
      icon: '🧳',
      color: 'purple',
      detail: 'Total travel packages'
    },
    {
      title: 'Total Categories',
      value: allCategories.length,
      icon: '🗂️',
      color: 'orange',
      detail: 'Travel categories'
    },
    {
      title: 'Registered Users',
      value: allUsers.length,
      icon: '👥',
      color: 'green',
      detail: 'Total registered users'
    },
    {
      title: 'Active Packages',
      value: activePackages,
      icon: '✈️',
      color: 'pink',
      detail: 'Currently available packages'
    },
    {
      title: 'Active Offers',
      value: activeOffers,
      icon: '🎁',
      color: 'cyan',
      detail: 'Active promotional offers'
    }
  ]

  const categoryCounts = allDestinations.reduce((result, item) => {
    const category = item.category || 'Other'
    result[category] = (result[category] || 0) + 1
    return result
  }, {})

  const packageCounts = {
    Available: activePackages,
    Unavailable: unavailablePackages
  }

  const maxCategoryCount = Math.max(
    1,
    ...Object.values(categoryCounts)
  )

  const maxPackageCount = Math.max(
    1,
    ...Object.values(packageCounts)
  )

  return (
    <div className="dashboard-page">

      <div className="dashboard-welcome">
        <div>
          <span className="welcome-label">OVERVIEW</span>
          <h2>Dashboard Overview</h2>
          <p>
            Welcome back! Here's what's happening with your travel portal.
          </p>
        </div>

        <div className="welcome-icon">✈️</div>
      </div>

      {/* DASHBOARD SUMMARY CARDS */}
      <div className="dashboard-stats">
        {dashboardStats.map((stat, index) => (
          <div className="stat-card" key={index}>
            <div className="stat-card-top">
              <div className={`stat-icon ${stat.color}`}>
                {stat.icon}
              </div>
              <span className="stat-menu">•••</span>
            </div>

            <h3>{String(stat.value).padStart(2, '0')}</h3>
            <h4>{stat.title}</h4>
            <p>{stat.detail}</p>
          </div>
        ))}
      </div>

      {/* DESTINATIONS AND PACKAGES */}
      <div className="dashboard-overview-grid">

        <div className="dashboard-info-card">
          <h3>Recent Destinations</h3>
          <p>Latest available destinations</p>

          {allDestinations.slice(-5).reverse().map(item => (
            <div className="overview-row" key={item.id}>
              <span>{item.name}</span>
              <strong>{item.category}</strong>
            </div>
          ))}

          <button
            className="add-button"
            onClick={() => navigate('/admin/destinations')}
          >
            View All Destinations
          </button>
        </div>

        <div className="dashboard-info-card">
          <h3>Recent Travel Packages</h3>
          <p>Latest package details and availability</p>

          {allPackages.slice(-5).reverse().map(item => (
            <div className="overview-row" key={item.id}>
              <span>
                {item.title}
                <br />
                <small>
                  {item.available !== false ? 'Available' : 'Unavailable'}
                </small>
              </span>

              <strong>
                ₹{Number(item.price).toLocaleString('en-IN')}
              </strong>
            </div>
          ))}

          <button
            className="add-button"
            onClick={() => navigate('/admin/packages')}
          >
            View All Packages
          </button>
        </div>

      </div>

      {/* USERS AND OFFERS */}
      <div className="dashboard-overview-grid">

        <div className="dashboard-info-card">
          <h3>Recent Registered Users</h3>
          <p>Recently registered users</p>

          {allUsers.length > 0 ? (
            allUsers.slice(-5).reverse().map(user => (
              <div className="overview-row" key={user.id}>
                <span>
                  {user.name}
                  <br />
                  <small>{user.email}</small>
                </span>

                <strong className={
                  user.active ? 'status-active' : 'status-inactive'
                }>
                  {user.active ? 'Active' : 'Inactive'}
                </strong>
              </div>
            ))
          ) : (
            <p>No registered users available.</p>
          )}

          <button
            className="add-button"
            onClick={() => navigate('/admin/users')}
          >
            View All Users
          </button>
        </div>

        <div className="dashboard-info-card">
          <h3>Offers & Promotions</h3>
          <p>Latest promotional offers</p>

          {allOffers.slice(-5).reverse().map(offer => {
            const expired = offer.validity < today

            return (
              <div className="overview-row" key={offer.id}>
                <span>
                  {offer.title}
                  <br />
                  <small>{offer.discount}% Discount</small>
                </span>

                <strong className={
                  expired || !offer.active
                    ? 'status-inactive'
                    : 'status-active'
                }>
                  {expired
                    ? 'Expired'
                    : offer.active ? 'Active' : 'Inactive'}
                </strong>
              </div>
            )
          })}

          <button
            className="add-button"
            onClick={() => navigate('/admin/offers')}
          >
            View All Offers
          </button>
        </div>

      </div>

      {/* DASHBOARD CHARTS */}
      <div className="dashboard-overview-grid">

        <div className="dashboard-info-card">
          <h3>Destinations by Category</h3>
          <p>Category-wise destination statistics</p>

          {Object.entries(categoryCounts).map(([category, count]) => (
            <div className="chart-row" key={category}>
              <div className="chart-label">
                <span>{category}</span>
                <strong>{count}</strong>
              </div>

              <div className="chart-track">
                <div
                  className="chart-bar"
                  style={{
                    width: `${(count / maxCategoryCount) * 100}%`
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="dashboard-info-card">
          <h3>Packages by Availability</h3>
          <p>Available and unavailable packages</p>

          {Object.entries(packageCounts).map(([status, count]) => (
            <div className="chart-row" key={status}>
              <div className="chart-label">
                <span>{status}</span>
                <strong>{count}</strong>
              </div>

              <div className="chart-track">
                <div
                  className="chart-bar"
                  style={{
                    width: `${(count / maxPackageCount) * 100}%`
                  }}
                />
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* QUICK OVERVIEW AND RECENT ACTIVITIES */}
      <div className="dashboard-bottom">

        <div className="dashboard-info-card">
          <h3>Quick Overview</h3>
          <p>Your travel portal is ready to manage.</p>

          <div className="overview-row">
            <span>Destinations</span>
            <strong>{allDestinations.length}</strong>
          </div>

          <div className="overview-row">
            <span>Travel Packages</span>
            <strong>{allPackages.length}</strong>
          </div>

          <div className="overview-row">
            <span>Available Packages</span>
            <strong>{activePackages}</strong>
          </div>

          <div className="overview-row">
            <span>Unavailable Packages</span>
            <strong>{unavailablePackages}</strong>
          </div>

          <div className="overview-row">
            <span>Categories</span>
            <strong>{allCategories.length}</strong>
          </div>

          <div className="overview-row">
            <span>Users</span>
            <strong>{allUsers.length}</strong>
          </div>

          <div className="overview-row">
            <span>Active Offers</span>
            <strong>{activeOffers}</strong>
          </div>
        </div>

        <div className="dashboard-info-card activity-card">
          <h3>Recent Activities</h3>
          <p>Latest portal updates</p>

          {activities.length > 0 ? (
            activities.map(activity => (
              <div className="activity-item" key={activity.id}>
                <span className="activity-dot blue-dot"></span>

                <div>
                  <strong>{activity.message}</strong>
                  <small>{activity.date}</small>
                </div>
              </div>
            ))
          ) : (
            <p>No recent activities available.</p>
          )}
        </div>

      </div>

    </div>
  )
}

export default AdminDashboard
