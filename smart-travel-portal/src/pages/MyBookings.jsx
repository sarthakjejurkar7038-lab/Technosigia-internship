
import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import apiRequest from '../services/api'
import '../styles/pages.css'

function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const fetchBookings = async () => {
      try {
        const currentUser = JSON.parse(
          localStorage.getItem('currentUser') || 'null'
        )

        if (!currentUser || !localStorage.getItem('authToken')) {
          if (active) {
            setUser(null)
            setLoading(false)
          }
          return
        }

        if (active) setUser(currentUser)

        const data = await apiRequest('/bookings/')

        if (active) {
          const apiBookings = Array.isArray(data)
            ? data
            : data.results || []

          const formattedBookings = apiBookings.map((booking) => ({
            id: booking.id,
            bookingReference: `PRV-${booking.id}`,
            bookingType: 'Package Booking',
            packageTitle:
              booking.package_title ||
              booking.package?.title ||
              'Travel Booking',
            travelDate: booking.travel_date,
            duration: booking.package_duration || 'Not available',
            travellers: booking.travellers,
            totalPrice: Number(booking.total_amount || 0),
            status: booking.status || 'Pending',
            paymentStatus: booking.payment_status || 'Unpaid',
            paymentMethod: booking.payment_method || '',
            createdAt: booking.created_at,
          }))

          setBookings(formattedBookings)
          setError('')
        }
      } catch (err) {
        console.error('My Bookings API error:', err)

        if (active) {
          setBookings([])
          setError(
            err.message || 'Unable to load your bookings. Please try again.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    fetchBookings()

    return () => {
      active = false
    }
  }, [])

  const formatDate = (date) => {
    if (!date) return 'Not available'

    const parsedDate = new Date(`${date}T00:00:00`)

    if (isNaN(parsedDate.getTime())) return 'Not available'

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const formatCreatedDate = (date) => {
    if (!date) return 'Not available'

    const parsedDate = new Date(date)

    if (isNaN(parsedDate.getTime())) return 'Not available'

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  if (!user && !loading) {
    return <Navigate to="/user/login" replace />
  }

  if (loading) {
    return (
      <div className="my-bookings-page">
        <div className="container">
          <p>Loading your bookings...</p>
        </div>
      </div>
    )
  }

  const sortedBookings = [...bookings].sort((a, b) => {
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  })

  return (
    <div className="my-bookings-page">

      <section className="my-bookings-hero">
        <div className="container">
          <span>YOUR TRAVEL JOURNEY</span>
          <h1>My Bookings</h1>
          <p>
            View and manage all your travel booking requests in one place.
          </p>
        </div>
      </section>

      <section className="my-bookings-content">
        <div className="container">

          <div className="my-bookings-heading">
            <div>
              <h2>Your Booking Requests</h2>
              <p>
                Welcome back, {user.name || 'Traveller'}!
              </p>
            </div>

            <div className="booking-count">
              {bookings.length} {bookings.length === 1 ? 'Booking' : 'Bookings'}
            </div>
          </div>

          {error && (
            <div className="booking-message error" role="alert">
              {error}
            </div>
          )}

          {bookings.length === 0 && !error ? (
            <div className="my-bookings-empty">
              <div className="empty-icon">✈</div>
              <h2>No Bookings Yet</h2>
              <p>
                You haven't submitted any booking requests.
                Explore our packages and plan your next journey.
              </p>
              <Link to="/packages" className="my-bookings-btn">
                Explore Packages
              </Link>
            </div>
          ) : (
            <div className="my-bookings-list">

              {sortedBookings.map((booking, index) => {
                const status = booking.status || 'Pending'
                const statusClass = status.toLowerCase()

                const bookingTitle =
                  booking.packageTitle || 'Travel Booking'

                const bookingId =
                  booking.bookingReference || booking.id || 'Not available'

                const totalAmount = booking.totalPrice ?? 0

                const paymentStatus =
                  booking.paymentStatus || 'Unpaid'

                const footerMessage =
                  status === 'Confirmed'
                    ? 'Your booking is confirmed.'
                    : status === 'Cancelled'
                      ? 'This booking has been cancelled.'
                      : status === 'Completed'
                        ? 'Your journey has been completed.'
                        : 'Waiting for booking confirmation.'

                return (
                  <article
                    className="my-booking-card"
                    key={
                      bookingId !== 'Not available'
                        ? bookingId
                        : `${booking.createdAt || 'booking'}-${index}`
                    }
                  >

                    <div className="my-booking-top">
                      <div>
                        <span className="my-booking-label">
                          BOOKING REQUEST
                        </span>

                        <h3>{bookingTitle}</h3>

                        <p>
                          Booking ID: #{bookingId}
                        </p>
                      </div>

                      <span className={`my-booking-status ${statusClass}`}>
                        {status}
                      </span>
                    </div>

                    <div className="my-booking-details">

                      <div>
                        <span>Travel Date</span>
                        <strong>
                          {formatDate(booking.travelDate)}
                        </strong>
                      </div>

                      <div>
                        <span>Duration</span>
                        <strong>
                          {booking.duration}
                        </strong>
                      </div>

                      <div>
                        <span>Travellers</span>
                        <strong>
                          {booking.travellers || 'Not available'}
                          {booking.travellers
                            ? Number(booking.travellers) === 1
                              ? ' Person'
                              : ' People'
                            : ''}
                        </strong>
                      </div>

                      <div>
                        <span>Total Amount</span>
                        <strong className="my-booking-price">
                          ₹{Number(totalAmount).toLocaleString('en-IN')}
                        </strong>
                      </div>

                      <div>
                        <span>Payment Status</span>
                        <strong className="my-booking-price">
                          {paymentStatus}
                        </strong>
                      </div>

                    </div>

                    <div className="my-booking-footer">
                      <span>
                        Requested on {formatCreatedDate(booking.createdAt)}
                      </span>

                      <span>
                        {booking.paymentMethod
                          ? `Payment Method: ${booking.paymentMethod}`
                          : `Payment: ${paymentStatus}`}
                      </span>

                      <span>{footerMessage}</span>
                    </div>

                  </article>
                )
              })}

            </div>
          )}

        </div>
      </section>

    </div>
  )
}

export default MyBookings
