
import { useParams, Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import apiRequest from '../services/api'
import NotFound from './NotFound'
import '../styles/pages.css'

function formatList(value) {
  if (Array.isArray(value)) {
    return value
  }

  if (typeof value === 'string' && value.trim()) {
    return value
      .split(/\r?\n|,/)
      .map((item) => item.trim())
      .filter(Boolean)
  }

  return []
}

function formatReviewDate(value) {
  if (!value) return ''

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleDateString('en-IN')
}

function PackageDetails() {
  const { id } = useParams()

  const [selectedPackage, setSelectedPackage] = useState(null)
  const [allPackages, setAllPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [currentUser, setCurrentUser] = useState(null)
  const [reviews, setReviews] = useState([])
  const [reviewsLoading, setReviewsLoading] = useState(true)
  const [rating, setRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [message, setMessage] = useState('')
  const [reviewError, setReviewError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // FETCH PACKAGE DETAILS
  useEffect(() => {
    let active = true

    const fetchPackageDetails = async () => {
      try {
        setLoading(true)
        setError('')

        const [packageData, packagesData, destinationsData] =
          await Promise.all([
            apiRequest(`/packages/${id}/`),
            apiRequest('/packages/'),
            apiRequest('/destinations/'),
          ])

        const destinations = Array.isArray(destinationsData)
          ? destinationsData
          : destinationsData.results || []

        const destinationMap = new Map(
          destinations.map((destination) => [
            String(destination.id),
            destination.name,
          ])
        )

        const formatPackage = (item) => {
          const destinationName =
            item.destination_name ||
            (typeof item.destination === 'object'
              ? item.destination?.name
              : destinationMap.get(String(item.destination))) ||
            'Destination'

          return {
            id: item.id,
            title: item.title,
            location: destinationName,
            duration: item.duration || '',
            price: Number(item.price || 0),
            description: item.description || '',
            highlights: formatList(item.inclusions),
            exclusions: formatList(item.exclusions),
            color: '#142b4a',
            popular: Boolean(item.is_featured),
            image: item.image || '',
          }
        }

        const formattedPackage = formatPackage(packageData)

        const packageList = Array.isArray(packagesData)
          ? packagesData
          : packagesData.results || []

        if (active) {
          setSelectedPackage(formattedPackage)
          setAllPackages(packageList.map(formatPackage))
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load package details.')
          setSelectedPackage(null)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchPackageDetails()

    return () => {
      active = false
    }
  }, [id])

  // LOAD CURRENT USER
  useEffect(() => {
    try {
      const user = JSON.parse(
        localStorage.getItem('currentUser') || 'null'
      )

      setCurrentUser(user)
    } catch {
      setCurrentUser(null)
    }

    setMessage('')
    setReviewError('')
    setRating(5)
    setReviewText('')
  }, [id])

  // FETCH APPROVED REVIEWS
  useEffect(() => {
    let active = true

    const fetchReviews = async () => {
      try {
        setReviewsLoading(true)
        setReviewError('')

        const data = await apiRequest(`/reviews/?package=${id}`)

        const reviewList = Array.isArray(data)
          ? data
          : data.results || []

        if (active) {
          setReviews(reviewList)
        }
      } catch (err) {
        if (active) {
          setReviews([])
          setReviewError(
            err.message || 'Unable to load customer reviews.'
          )
        }
      } finally {
        if (active) {
          setReviewsLoading(false)
        }
      }
    }

    fetchReviews()

    return () => {
      active = false
    }
  }, [id])

  // LOAD CURRENT USER'S APPROVED REVIEW
  useEffect(() => {
    const ownReview = reviews.find((review) => review.is_owner)

    if (ownReview) {
      setRating(Number(ownReview.rating))
      setReviewText(ownReview.comment || '')
    }
  }, [reviews])

  if (loading) {
    return (
      <section className="page-section">
        <p className="empty-text">Loading package details...</p>
      </section>
    )
  }

  if (error) {
    return (
      <section className="page-section">
        <div className="no-results">
          <h3>Unable to load package</h3>
          <p>{error}</p>
          <Link to="/packages" className="btn btn-primary">
            Back to Packages
          </Link>
        </div>
      </section>
    )
  }

  if (!selectedPackage) {
    return <NotFound />
  }

  const relatedPackages = allPackages
    .filter((item) => item.id !== selectedPackage.id)
    .slice(0, 3)

  const averageRating = reviews.length
    ? (
        reviews.reduce(
          (total, review) => total + Number(review.rating),
          0
        ) / reviews.length
      ).toFixed(1)
    : '0.0'

  const existingUserReview = reviews.find(
    (review) => review.is_owner
  )

  // SUBMIT REVIEW TO DJANGO API
  const handleReviewSubmit = async (event) => {
    event.preventDefault()

    setMessage('')
    setReviewError('')

    const token = localStorage.getItem('authToken')

    if (!currentUser || !token) {
      setMessage('Please login to submit your review.')
      return
    }

    if (!reviewText.trim()) {
      setMessage('Please write your review before submitting.')
      return
    }

    try {
      setSubmitting(true)

      const reviewData = {
        package: selectedPackage.id,
        rating: Number(rating),
        title: '',
        comment: reviewText.trim(),
      }

      if (existingUserReview) {
        await apiRequest(`/reviews/${existingUserReview.id}/`, {
          method: 'PATCH',
          body: JSON.stringify(reviewData),
        })
      } else {
        await apiRequest('/reviews/', {
          method: 'POST',
          body: JSON.stringify(reviewData),
        })
      }

      setReviewText('')
      setRating(5)

      setMessage(
        existingUserReview
          ? 'Your updated review has been submitted for admin approval.'
          : 'Your review has been submitted successfully and is pending admin approval.'
      )

      const data = await apiRequest(`/reviews/?package=${id}`)

      const reviewList = Array.isArray(data)
        ? data
        : data.results || []

      setReviews(reviewList)
    } catch (err) {
      setReviewError(
        err.message || 'Unable to submit your review. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="package-details-page">

      {/* PACKAGE HERO */}
      <section
        className="package-details-hero"
        style={{ background: selectedPackage.color }}
      >
        <div className="package-details-hero-content">

          <Link to="/packages" className="package-back-link">
            ← Back to Packages
          </Link>

          {selectedPackage.popular && (
            <span className="package-popular-label">
              Popular Package
            </span>
          )}

          <h1>{selectedPackage.title}</h1>
          <p>{selectedPackage.location}</p>

          <div className="package-hero-meta">
            <span>◷ {selectedPackage.duration}</span>
            <span>
              ₹{selectedPackage.price.toLocaleString('en-IN')} / person
            </span>
          </div>

        </div>
      </section>

      {/* PACKAGE INFORMATION */}
      <section className="package-details-content">

        <div className="package-details-main">

          <div className="package-info-card">
            <h2>About This Package</h2>
            <p>
              {selectedPackage.description ||
                `Explore ${selectedPackage.location} with our ${selectedPackage.title}. Enjoy a comfortable and memorable travel experience with carefully planned arrangements.`}
            </p>
          </div>

          <div className="package-info-card">
            <h2>Package Highlights</h2>

            {selectedPackage.highlights.length > 0 ? (
              <div className="package-highlights-list">
                {selectedPackage.highlights.map((highlight, index) => (
                  <div key={index} className="package-highlight-item">
                    <span>✓</span>
                    <p>{highlight}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p>Package highlights will be updated soon.</p>
            )}
          </div>

        </div>

        {/* BOOKING CARD */}
        <aside className="package-booking-card">

          <span className="package-price-label">
            Price per person
          </span>

          <h2>
            ₹{selectedPackage.price.toLocaleString('en-IN')}
          </h2>

          <p>{selectedPackage.duration}</p>

          <div className="package-booking-divider" />

          <div className="package-summary-item">
            <span>Destination</span>
            <strong>{selectedPackage.location}</strong>
          </div>

          <div className="package-summary-item">
            <span>Duration</span>
            <strong>{selectedPackage.duration}</strong>
          </div>

          <div className="package-summary-item">
            <span>Package Type</span>
            <strong>
              {selectedPackage.popular ? 'Popular' : 'Standard'}
            </strong>
          </div>

          <Link
            to={`/booking/${selectedPackage.id}`}
            className="btn btn-primary package-booking-btn"
          >
            Book This Package
          </Link>

          <p className="package-booking-note">
            Secure your booking request today.
          </p>

        </aside>

      </section>

      {/* REVIEWS AND RATINGS */}
      <section className="package-reviews-section">

        <div className="package-reviews-container">

          <div className="package-reviews-heading">
            <span>TRAVELLER EXPERIENCES</span>
            <h2>Reviews & Ratings</h2>
            <p>
              See what travellers think about this package.
            </p>
          </div>

          {/* RATING SUMMARY */}
          <div className="package-rating-summary">

            <div className="package-average-rating">
              <strong>{averageRating}</strong>

              <div className="package-average-stars">
                {'★'.repeat(Math.round(Number(averageRating)))}
                {'☆'.repeat(5 - Math.round(Number(averageRating)))}
              </div>

              <span>
                {reviews.length}{' '}
                {reviews.length === 1 ? 'Review' : 'Reviews'}
              </span>
            </div>

            <div className="package-rating-description">
              <h3>Customer Feedback</h3>
              <p>
                Ratings and reviews submitted by registered users
                for this travel package.
              </p>
            </div>

          </div>

          {/* REVIEW FORM */}
          <div className="package-review-form-card">

            <h3>
              {existingUserReview
                ? 'Update Your Review'
                : 'Write a Review'}
            </h3>

            {currentUser ? (
              <form onSubmit={handleReviewSubmit}>

                <label className="review-form-label">
                  Your Rating
                </label>

                <div className="review-star-selector">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      className={star <= rating ? 'active' : ''}
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} out of 5 stars`}
                    >
                      ★
                    </button>
                  ))}
                  <span>{rating} out of 5</span>
                </div>

                <label
                  htmlFor="package-review"
                  className="review-form-label"
                >
                  Your Experience
                </label>

                <textarea
                  id="package-review"
                  value={reviewText}
                  onChange={(event) => setReviewText(event.target.value)}
                  placeholder="Share your experience with this package..."
                  rows="5"
                  maxLength="1000"
                  required
                />

                <div className="review-character-count">
                  {reviewText.length}/1000 characters
                </div>

                <button
                  type="submit"
                  className="package-review-submit"
                  disabled={submitting}
                >
                  {submitting
                    ? 'Submitting...'
                    : existingUserReview
                      ? 'Update Review'
                      : 'Submit Review'}
                </button>

                {message && (
                  <p className="package-review-message success">
                    {message}
                  </p>
                )}

                {reviewError && (
                  <p className="package-review-message">
                    {reviewError}
                  </p>
                )}

              </form>
            ) : (
              <div className="package-review-login">
                <p>Please login to share your experience and rating.</p>
                <Link to="/user/login">
                  Login to Write a Review →
                </Link>
              </div>
            )}

          </div>

          {/* CUSTOMER REVIEW LIST */}
          <div className="package-customer-reviews">

            <h3>Customer Reviews ({reviews.length})</h3>

            {reviewsLoading ? (
              <p className="empty-text">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <div className="no-package-reviews">
                <div>☆</div>
                <h4>No Reviews Yet</h4>
                <p>
                  Be the first to share your experience with this package.
                </p>
              </div>
            ) : (
              <div className="package-review-list">

                {reviews.map((review) => (
                  <article
                    className="package-review-item"
                    key={review.id}
                  >

                    <div className="package-review-top">

                      <div className="package-review-user">
                        <div className="package-review-avatar">
                          {review.username?.charAt(0).toUpperCase() || 'C'}
                        </div>

                        <div>
                          <h4>{review.username || 'Customer'}</h4>
                          <span>{formatReviewDate(review.created_at)}</span>
                        </div>
                      </div>

                      <div className="package-review-stars">
                        {'★'.repeat(Number(review.rating))}
                        {'☆'.repeat(5 - Number(review.rating))}
                      </div>

                    </div>

                    <p className="package-review-comment">
                      {review.comment}
                    </p>

                    {review.is_owner && (
                      <span className="your-review-label">
                        Your Review
                      </span>
                    )}

                  </article>
                ))}

              </div>
            )}

          </div>

        </div>

      </section>

      {/* RELATED PACKAGES */}
      <section className="related-packages-section">

        <div className="related-packages-heading">
          <h2>Explore More Packages</h2>
          <p>Discover more destinations for your next journey.</p>
        </div>

        <div className="related-packages-grid">

          {relatedPackages.map((item) => (
            <div
              className="related-package-card"
              key={item.id}
              style={{ background: item.color }}
            >

              <div>
                <span>{item.duration}</span>
                <h3>{item.title}</h3>
                <p>{item.location}</p>
                <strong>
                  ₹{item.price.toLocaleString('en-IN')} / person
                </strong>
              </div>

              <Link to={`/packages/${item.id}`}>
                View Details →
              </Link>

            </div>
          ))}

        </div>

      </section>

    </div>
  )
}

export default PackageDetails
