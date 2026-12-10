import Login from './pages/Login'
import UserLogin from './pages/UserLogin'
import ManageEnquiries from './admin/pages/ManageEnquiries'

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

import Home from './pages/Home'
import Destinations from './pages/Destinations'
import DestinationDetails from './pages/DestinationDetails'
import Packages from './pages/Packages'
import PackageDetails from './pages/PackageDetails'
import Favorites from './pages/Favorites'
import About from './pages/About'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'

function App() {
  const location = useLocation()
  const isAdminPath = location.pathname.startsWith('/admin')

  return (
    <ActivityProvider>
      <FavoritesProvider>
        <div className="app">
          <ScrollToTop />

          {!isAdminPath && <Header />}

          <main className="main-content">
            <Routes>
              {/* Public Website Routes */}
              <Route path="/" element={<Home />} />

              <Route path="/user/login" element={<UserLogin />} />

              <Route path="/login" element={<Login />} />

              <Route path="/destinations" element={<Destinations />} />
              <Route path="/destinations/:id" element={<DestinationDetails />} />

              <Route path="/packages" element={<Packages />} />
              <Route path="/packages/:id" element={<PackageDetails />} />

              <Route path="/favorites" element={<Favorites />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />

              {/* Admin Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />

              <Route element={<ProtectedRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="destinations" element={<ManageDestinations />} />
                  <Route path="packages" element={<ManagePackages />} />
                  <Route path="categories" element={<ManageCategories />} />
                  <Route path="users" element={<ManageUsers />} />
                  <Route path="enquiries" element={<ManageEnquiries />} />
                  <Route path="offers" element={<ManageOffers />} />
                  <Route path="settings" element={<AdminSettings />} />
                </Route>
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>

          {!isAdminPath && <Footer />}
        </div>
      </FavoritesProvider>
    </ActivityProvider>
  )
}

export default App
