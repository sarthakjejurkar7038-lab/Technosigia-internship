
import { useEffect, useMemo, useState } from 'react'
import { useActivity } from '../context/ActivityContext'
import apiRequest from '../../services/api'
import '../admin.css'

function ManageBookings() {
  const [bookings, setBookings] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)

  const { addActivity } = useActivity()

  const loadBookings = async () => {
    try {
      setError('')

      const [bookingData, packageData] = await Promise.all([
        apiRequest('/bookings/', { isAdmin: true }),
        apiRequest('/packages/', { isAdmin: true })
      ])

      const bookingList = Array.isArray(bookingData)
        ? bookingData
        : bookingData.results || []

      const packageList = Array.isArray(packageData)
        ? packageData
        : packageData.results || []

      const formattedBookings = bookingList.map(booking => {
        const selectedPackage = packageList.find(
          item => String(item.id) === String(booking.package)
        )

        return {
          ...booking,
          packageTitle: booking.package_title || selectedPackage?.title || 'N/A',
          packagePrice: selectedPackage?.price || 0,
          duration: selectedPackage?.duration || 'N/A',
          name: booking.full_name || 'N/A',
          phone: booking.mobile_number || 'N/A',
          travelDate: booking.travel_date,
          totalPrice: booking.total_amount,
          travellers: booking.travellers || 1,
          notes: booking.special_requests || '',
          createdAt: booking.created_at
        }
      })

      formattedBookings.sort((a, b) => b.id - a.id)
      setBookings(formattedBookings)

      if (selectedBooking) {
        const updatedSelected = formattedBookings.find(
          item => item.id === selectedBooking.id
        )
        setSelectedBooking(updatedSelected || null)
      }
    } catch (err) {
      setError(err.message || 'Unable to load bookings.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBookings()
  }, [])

  const updateStatus = async (booking, newStatus) => {
    try {
      setUpdatingId(booking.id)
      setError('')

      await apiRequest(`/bookings/${booking.id}/`, {
        method: 'PATCH',
        isAdmin: true,
        body: JSON.stringify({ status: newStatus })
      })

      addActivity(
        `Booking status updated: ${booking.packageTitle} - ${newStatus}`
      )

      setBookings(prev =>
        prev.map(item =>
          item.id === booking.id
            ? { ...item, status: newStatus }
            : item
        )
      )

      setSelectedBooking(current =>
        current && current.id === booking.id
          ? { ...current, status: newStatus }
          : current
      )
    } catch (err) {
      setError(err.message || 'Unable to update booking status.')
    } finally {
      setUpdatingId(null)
    }
  }

  const filteredBookings = useMemo(() => {
    return bookings.filter(booking => {
      const searchText = search.trim().toLowerCase()

      const matchesSearch =
        (booking.packageTitle || '').toLowerCase().includes(searchText) ||
        (booking.name || '').toLowerCase().includes(searchText) ||
        (booking.email || '').toLowerCase().includes(searchText) ||
        String(booking.id).includes(searchText)

      const matchesStatus =
        statusFilter === 'All' ||
        (booking.status || 'Pending') === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [bookings, search, statusFilter])

  const pendingCount = bookings.filter(
    booking => booking.status === 'Pending'
  ).length

  const confirmedCount = bookings.filter(
    booking => booking.status === 'Confirmed'
  ).length

  const cancelledCount = bookings.filter(
    booking => booking.status === 'Cancelled'
  ).length

  const formatDate = date => {
    if (!date) return 'N/A'

    const parsed = new Date(date)
    if (Number.isNaN(parsed.getTime())) return 'N/A'

    return parsed.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const formatDateTime = date => {
    if (!date) return 'N/A'

    const parsed = new Date(date)
    if (Number.isNaN(parsed.getTime())) return 'N/A'

    return parsed.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatAmount = amount =>
    `₹${Number(amount || 0).toLocaleString('en-IN')}`

  return (
    <div className="manage-bookings-page">

      <div className="admin-page-header">
        <div>
          <h2>Manage Bookings</h2>
          <p>View and manage customer travel booking requests.</p>
        </div>

        <button
          type="button"
          className="admin-primary-btn"
          onClick={loadBookings}
        >
          ↻ Refresh Bookings
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="booking-stats-grid">
        <div className="booking-stat-card">
          <span>Total Bookings</span>
          <h3>{bookings.length}</h3>
          <small>All booking requests</small>
        </div>

        <div className="booking-stat-card pending-stat">
          <span>Pending</span>
          <h3>{pendingCount}</h3>
          <small>Awaiting confirmation</small>
        </div>

        <div className="booking-stat-card confirmed-stat">
          <span>Confirmed</span>
          <h3>{confirmedCount}</h3>
          <small>Confirmed bookings</small>
        </div>

        <div className="booking-stat-card cancelled-stat">
          <span>Cancelled</span>
          <h3>{cancelledCount}</h3>
          <small>Cancelled bookings</small>
        </div>
      </div>

      <div className="booking-admin-filters">
        <input
          type="text"
          placeholder="Search customer, package or booking ID..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="booking-admin-table-wrapper">
        <table className="booking-admin-table">
          <thead>
            <tr>
              <th>Booking Details</th>
              <th>Customer</th>
              <th>Travel Date</th>
              <th>Travellers</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th>Update Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8">Loading bookings...</td>
              </tr>
            ) : filteredBookings.length > 0 ? (
              filteredBookings.map(booking => {
                const status = booking.status || 'Pending'

                return (
                  <tr key={booking.id}>
                    <td>
                      <strong>{booking.packageTitle}</strong>
                      <small>#{booking.id}</small>
                    </td>

                    <td>
                      <strong>{booking.name}</strong>
                      <small>{booking.email || 'N/A'}</small>
                      <small>{booking.phone}</small>
                    </td>

                    <td>{formatDate(booking.travelDate)}</td>
                    <td>{booking.travellers}</td>

                    <td className="booking-admin-amount">
                      {formatAmount(booking.totalPrice)}
                    </td>

                    <td>
                      <span className={`admin-booking-status ${status.toLowerCase()}`}>
                        {status}
                      </span>
                    </td>

                    <td>
                      <select
                        className="booking-status-select"
                        value={status}
                        disabled={updatingId === booking.id}
                        onChange={e => updateStatus(booking, e.target.value)}
                        aria-label={`Update status for booking ${booking.id}`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Cancelled">Cancelled</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="booking-view-btn"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                )
              })
            ) : (
              <tr>
                <td colSpan="8" className="booking-empty-row">
                  {bookings.length === 0
                    ? 'No booking requests available yet.'
                    : 'No bookings match your search or filter.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="booking-admin-footer">
        Showing {filteredBookings.length} of {bookings.length} bookings
      </div>

      {selectedBooking && (
        <div
          className="booking-modal-overlay"
          onClick={() => setSelectedBooking(null)}
        >
          <div
            className="booking-details-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="booking-modal-header">
              <div>
                <span className="booking-modal-eyebrow">
                  BOOKING INFORMATION
                </span>
                <h2>Booking Details</h2>
                <p>Booking ID: #{selectedBooking.id}</p>
              </div>

              <button
                type="button"
                className="booking-modal-close"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
              >
                ×
              </button>
            </div>

            <div className="booking-modal-body">

              <div className="booking-detail-section">
                <h3>Customer Information</h3>

                <div className="booking-detail-grid">
                  <div>
                    <span>Full Name</span>
                    <strong>{selectedBooking.name}</strong>
                  </div>

                  <div>
                    <span>Email Address</span>
                    <strong>{selectedBooking.email || 'N/A'}</strong>
                  </div>

                  <div>
                    <span>Mobile Number</span>
                    <strong>{selectedBooking.phone}</strong>
                  </div>
                </div>
              </div>

              <div className="booking-detail-section">
                <h3>Package Information</h3>

                <div className="booking-detail-grid">
                  <div>
                    <span>Package Name</span>
                    <strong>{selectedBooking.packageTitle}</strong>
                  </div>

                  <div>
                    <span>Package Price (Per Person)</span>
                    <strong>{formatAmount(selectedBooking.packagePrice)}</strong>
                  </div>

                  <div>
                    <span>Package Duration</span>
                    <strong>{selectedBooking.duration}</strong>
                  </div>
                </div>
              </div>

              <div className="booking-detail-section">
                <h3>Travel Information</h3>

                <div className="booking-detail-grid">
                  <div>
                    <span>Travel Date</span>
                    <strong>{formatDate(selectedBooking.travelDate)}</strong>
                  </div>

                  <div>
                    <span>Number of Travellers</span>
                    <strong>{selectedBooking.travellers}</strong>
                  </div>

                  <div>
                    <span>Total Amount</span>
                    <strong className="booking-detail-total">
                      {formatAmount(selectedBooking.totalPrice)}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="booking-detail-section">
                <h3>Booking Status</h3>

                <div className="booking-modal-status-row">
                  <span className={`admin-booking-status ${(selectedBooking.status || 'Pending').toLowerCase()}`}>
                    {selectedBooking.status || 'Pending'}
                  </span>

                  <select
                    className="booking-status-select"
                    value={selectedBooking.status || 'Pending'}
                    disabled={updatingId === selectedBooking.id}
                    onChange={e => updateStatus(selectedBooking, e.target.value)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="booking-detail-section">
                <h3>Additional Information</h3>

                <div className="booking-detail-grid">
                  <div>
                    <span>Booking Created</span>
                    <strong>{formatDateTime(selectedBooking.createdAt)}</strong>
                  </div>
                </div>

                <div className="booking-notes-box">
                  <span>Customer Notes</span>
                  <p>
                    {selectedBooking.notes?.trim() ||
                      'No additional notes provided.'}
                  </p>
                </div>
              </div>

            </div>

            <div className="booking-modal-footer">
              <button
                type="button"
                className="booking-modal-done"
                onClick={() => setSelectedBooking(null)}
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default ManageBookings
