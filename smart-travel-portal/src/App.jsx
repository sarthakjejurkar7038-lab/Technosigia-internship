
import { useEffect, useState } from 'react'

import Login from './pages/Login'
import UserLogin from './pages/UserLogin'
import Profile from './pages/Profile'
import Booking from './pages/Booking'
import MyBookings from './pages/MyBookings'
import Offers from './pages/Offers'

import ManageEnquiries from './admin/pages/ManageEnquiries'
import ManageBookings from './admin/pages/ManageBookings'
import ManageReviews from './admin/pages/ManageReviews'

import { ActivityProvider } from './admin/context/ActivityContext'
import AdminLogin from './admin/pages/AdminLogin'
import ProtectedRoute from './admin/components/ProtectedRoute'
import AdminSettings from './admin/pages/AdminSettings'
import ManageOffers from './admin/pages/ManageOffers'
import ManageUsers from './admin/pages/ManageUsers'
import ManageCategories from './admin/pages/ManageCategories'
import ManagePackages from './admin/pages/ManagePackages'
import ManageDestinations from './admin/pages/ManageDestinations'
import AdminLayout from './admin/components/AdminLayout'
import AdminDashboard from './admin/pages/AdminDashboard'

import { Routes, Route, useLocation } from 'react-router-dom'
import { FavoritesProvider } from './context/FavoritesContext'

import Header from './components/Header'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import UserProtectedRoute from './components/UserProtectedRoute'

import Home from './pages/Home'
import Destinations from './pages/Destinations'
import DestinationDetails from './pages/DestinationDetails'
import Packages from './pages/Packages'
import PackageDetails from './pages/PackageDetails'
import Favorites from './pages/Favorites'
import About from './pages/About'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'

function MaintenancePage() {
  return (
    <div
      style={{
        minHeight: '75vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px 20px',
        background: '#f8f9fc',
        textAlign: 'center'
      }}
    >
      <div style={{ maxWidth: '600px' }}>

        <div
          style={{
            fontSize: '64px',
            marginBottom: '20px'
          }}
        >
          🛠️
        </div>

        <p
          style={{
            color: '#b68b35',
            fontWeight: '700',
            letterSpacing: '3px',
            fontSize: '13px'
          }}
        >
          PRAVASIO
        </p>

        <h1
          style={{
            color: '#14213d',
            fontSize: 'clamp(30px, 5vw, 44px)',
            margin: '12px 0',
            fontWeight: '800'
          }}
        >
          We'll Be Back Soon!
        </h1>

        <p
          style={{
            color: '#64748b',
            fontSize: '16px',
            lineHeight: '1.8',
            margin: '15px 0 25px'
          }}
        >
          Our website is currently undergoing scheduled
          maintenance to improve your experience.
          We appreciate your patience and will be back soon.
        </p>

        <div
          style={{
            display: 'inline-block',
            padding: '12px 22px',
            borderRadius: '30px',
            background: '#fff3d6',
            color: '#916515',
            fontWeight: '600',
            fontSize: '14px'
          }}
        >
          <span>● </span>
          Website Under Maintenance
        </div>

        <p
          style={{
            marginTop: '30px',
            color: '#94a3b8',
            fontSize: '13px'
          }}
        >
          Thank you for choosing Pravasio.
          Every Journey Begins Here.
        </p>

      </div>
    </div>
  )
}

function App() {
  const location = useLocation()
  const isAdminPath = location.pathname.startsWith('/admin')

  const [maintenanceMode, setMaintenanceMode] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem('adminSettings')
      )

      return saved?.maintenance ?? false
    } catch {
      return false
    }
  })

  useEffect(() => {
    const updateMaintenanceMode = () => {
      try {
        const saved = JSON.parse(
          localStorage.getItem('adminSettings')
        )

        setMaintenanceMode(saved?.maintenance ?? false)
      } catch {
        setMaintenanceMode(false)
      }
    }

    window.addEventListener(
      'adminSettingsUpdated',
      updateMaintenanceMode
    )

    window.addEventListener(
      'storage',
      updateMaintenanceMode
    )

    return () => {
      window.removeEventListener(
        'adminSettingsUpdated',
        updateMaintenanceMode
      )

      window.removeEventListener(
        'storage',
        updateMaintenanceMode
      )
    }
  }, [])

  const showMaintenancePage = maintenanceMode && !isAdminPath

  return (
    <ActivityProvider>
      <FavoritesProvider>
        <div className="app">

          <ScrollToTop />

          {!isAdminPath && !showMaintenancePage && <Header />}

          <main className="main-content">

            {showMaintenancePage ? (

              <MaintenancePage />

            ) : (

              <Routes>

                {/* PUBLIC WEBSITE ROUTES */}

                <Route path="/" element={<Home />} />

                <Route
                  path="/user/login"
                  element={<UserLogin />}
                />

                <Route
                  path="/login"
                  element={<Login />}
                />

                <Route
                  path="/destinations"
                  element={<Destinations />}
                />

                <Route
                  path="/destinations/:id"
                  element={<DestinationDetails />}
                />

                <Route
                  path="/packages"
                  element={<Packages />}
                />

                <Route
                  path="/packages/:id"
                  element={<PackageDetails />}
                />

                <Route
                  path="/offers"
                  element={<Offers />}
                />

                {/* PROTECTED USER ROUTES */}

                <Route element={<UserProtectedRoute />}>
                  <Route
                    path="/profile"
                    element={<Profile />}
                  />

                  <Route
                    path="/booking/:id"
                    element={<Booking />}
                  />

                  <Route
                    path="/my-bookings"
                    element={<MyBookings />}
                  />
                </Route>

                <Route
                  path="/favorites"
                  element={<Favorites />}
                />

                <Route
                  path="/about"
                  element={<About />}
                />

                <Route
                  path="/contact"
                  element={<Contact />}
                />

                {/* ADMIN ROUTES */}

                <Route
                  path="/admin/login"
                  element={<AdminLogin />}
                />

                <Route element={<ProtectedRoute />}>
                  <Route
                    path="/admin"
                    element={<AdminLayout />}
                  >

                    <Route
                      index
                      element={<AdminDashboard />}
                    />

                    <Route
                      path="destinations"
                      element={<ManageDestinations />}
                    />

                    <Route
                      path="packages"
                      element={<ManagePackages />}
                    />

                    <Route
                      path="bookings"
                      element={<ManageBookings />}
                    />

                    <Route
                      path="reviews"
                      element={<ManageReviews />}
                    />

                    <Route
                      path="categories"
                      element={<ManageCategories />}
                    />

                    <Route
                      path="users"
                      element={<ManageUsers />}
                    />

                    <Route
                      path="enquiries"
                      element={<ManageEnquiries />}
                    />

                    <Route
                      path="offers"
                      element={<ManageOffers />}
                    />

                    <Route
                      path="settings"
                      element={<AdminSettings />}
                    />

                  </Route>
                </Route>

                {/* PAGE NOT FOUND */}

                <Route
                  path="*"
                  element={<NotFound />}
                />

              </Routes>

            )}

          </main>

          {!isAdminPath && !showMaintenancePage && <Footer />}

        </div>
      </FavoritesProvider>
    </ActivityProvider>
  )
}

export default App
