
import { useEffect, useMemo, useState } from 'react'
import { useActivity } from '../context/ActivityContext'
import apiRequest from '../../services/api'
import '../admin.css'

function ManageReviews() {
  const [reviews, setReviews] = useState([])
  const [search, setSearch] = useState('')
  const [ratingFilter, setRatingFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [loading, setLoading] = useState(false)

  const { addActivity } = useActivity()

  // LOAD REVIEWS FROM DJANGO API
  const loadReviews = async () => {
    setLoading(true)

    try {
      const data = await apiRequest('/reviews/', {
        isAdmin: true
      })

      setReviews(Array.isArray(data) ? data : data.results || [])
    } catch (error) {
      console.error('Unable to load reviews:', error)
      alert(error.message || 'Unable to load reviews.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReviews()
  }, [])

  // APPROVE REVIEW
  const approveReview = async (review) => {
    try {
      await apiRequest(`/reviews/${review.id}/`, {
        method: 'PATCH',
        isAdmin: true,
        body: JSON.stringify({
          is_approved: true
        })
      })

      addActivity(
        `Review approved: ${review.package_title} - ${review.username}`
      )

      await loadReviews()
      alert('Review approved successfully.')
    } catch (error) {
      console.error('Unable to approve review:', error)
      alert(error.message || 'Unable to approve review.')
    }
  }

  // DELETE REVIEW
  const deleteReview = async (review) => {
    const confirmed = window.confirm(
      'Are you sure you want to permanently delete this review?'
    )

    if (!confirmed) return

    try {
      await apiRequest(`/reviews/${review.id}/`, {
        method: 'DELETE',
        isAdmin: true
      })

      addActivity(
        `Review deleted: ${review.package_title} - ${review.username}`
      )

      await loadReviews()
      alert('Review deleted successfully.')
    } catch (error) {
      console.error('Unable to delete review:', error)
      alert(error.message || 'Unable to delete review.')
    }
  }

  // SEARCH AND FILTER
  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const searchText = search.trim().toLowerCase()

      const matchesSearch =
        (review.username || '').toLowerCase().includes(searchText) ||
        (review.comment || '').toLowerCase().includes(searchText) ||
        (review.title || '').toLowerCase().includes(searchText) ||
        (review.package_title || '').toLowerCase().includes(searchText)

      const matchesRating =
        ratingFilter === 'All' ||
        Number(review.rating) === Number(ratingFilter)

      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Pending' && !review.is_approved) ||
        (statusFilter === 'Approved' && review.is_approved)

      return matchesSearch && matchesRating && matchesStatus
    })
  }, [reviews, search, ratingFilter, statusFilter])

  // REVIEW STATISTICS
  const averageRating = reviews.length
    ? (
        reviews.reduce(
          (total, review) => total + Number(review.rating || 0),
          0
        ) / reviews.length
      ).toFixed(1)
    : '0.0'

  const pendingCount = reviews.filter(
    (review) => !review.is_approved
  ).length

  const approvedCount = reviews.filter(
    (review) => review.is_approved
  ).length

  const formatDate = (date) => {
    if (!date) return 'N/A'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return 'N/A'

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  return (
    <div className="manage-reviews-page">

      {/* PAGE HEADER */}
      <div className="admin-page-header">
        <div>
          <h2>Manage Reviews</h2>
          <p>View, approve and manage customer reviews and ratings.</p>
        </div>

        <button
          type="button"
          className="review-refresh-btn"
          onClick={loadReviews}
          disabled={loading}
        >
          <span className="review-refresh-icon">↻</span>
          <span>{loading ? 'Loading...' : 'Refresh Reviews'}</span>
        </button>
      </div>

      {/* REVIEW STATISTICS */}
      <div className="review-stats-grid">

        <div className="review-stat-card">
          <span>Total Reviews</span>
          <h3>{reviews.length}</h3>
          <small>All customer reviews</small>
        </div>

        <div className="review-stat-card">
          <span>Average Rating</span>
          <h3>⭐ {averageRating}</h3>
          <small>Overall customer rating</small>
        </div>

        <div className="review-stat-card">
          <span>Five Star Reviews</span>
          <h3>
            {reviews.filter(
              (review) => Number(review.rating) === 5
            ).length}
          </h3>
          <small>Excellent ratings</small>
        </div>

        <div className="review-stat-card">
          <span>Pending Reviews</span>
          <h3>{pendingCount}</h3>
          <small>Waiting for approval</small>
        </div>

        <div className="review-stat-card">
          <span>Approved Reviews</span>
          <h3>{approvedCount}</h3>
          <small>Visible to customers</small>
        </div>

      </div>

      {/* SEARCH AND FILTERS */}
      <div className="review-admin-filters">

        <input
          type="text"
          placeholder="Search customer, package or comment..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
        >
          <option value="All">All Ratings</option>
          <option value="5">5 Stars</option>
          <option value="4">4 Stars</option>
          <option value="3">3 Stars</option>
          <option value="2">2 Stars</option>
          <option value="1">1 Star</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Reviews</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
        </select>

      </div>

      {/* REVIEWS TABLE */}
      <div className="review-admin-table-wrapper">

        <table className="review-admin-table">

          <thead>
            <tr>
              <th>Customer</th>
              <th>Package</th>
              <th>Rating</th>
              <th>Review</th>
              <th>Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredReviews.length > 0 ? (
              filteredReviews.map((review) => (
                <tr key={review.id}>

                  <td>
                    <strong>{review.username || 'N/A'}</strong>
                  </td>

                  <td>
                    <strong>{review.package_title || 'Unknown Package'}</strong>
                  </td>

                  <td>
                    <span className="review-rating">
                      {'★'.repeat(
                        Math.max(0, Math.min(5, Number(review.rating) || 0))
                      )}
                      {'☆'.repeat(
                        5 - Math.max(0, Math.min(5, Number(review.rating) || 0))
                      )}
                    </span>
                    <small>{review.rating || 0}/5</small>
                  </td>

                  <td className="review-comment-cell">
                    <strong>{review.title}</strong>
                    <br />
                    {review.comment || 'No comment'}
                  </td>

                  <td>{formatDate(review.created_at)}</td>

                  <td>
                    <span
                      className="admin-booking-status"
                      style={{
                        color: review.is_approved ? '#15803d' : '#b45309',
                        background: review.is_approved ? '#dcfce7' : '#fef3c7',
                        padding: '5px 10px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}
                    >
                      {review.is_approved ? 'Approved' : 'Pending'}
                    </span>
                  </td>

                  <td>
                    {!review.is_approved && (
                      <button
                        type="button"
                        className="review-refresh-btn"
                        onClick={() => approveReview(review)}
                      >
                        Approve
                      </button>
                    )}

                    <button
                      type="button"
                      className="review-delete-btn"
                      onClick={() => deleteReview(review)}
                    >
                      Delete
                    </button>
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="review-empty-row">
                  {loading
                    ? 'Loading reviews...'
                    : reviews.length === 0
                      ? 'No customer reviews available yet.'
                      : 'No reviews match your search or filter.'}
                </td>
              </tr>
            )}
          </tbody>

        </table>

      </div>

      {/* TABLE FOOTER */}
      <div className="review-admin-footer">
        Showing {filteredReviews.length} of {reviews.length} reviews
      </div>

    </div>
  )
}

export default ManageReviews
