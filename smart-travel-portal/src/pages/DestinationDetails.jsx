
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import destinationDetails from '../data/destinations.json'
import packages from '../data/packages.json'
import PackageList from '../components/PackageList'
import NotFound from './NotFound'
import apiRequest from '../services/api'
import '../styles/pages.css'

function DestinationDetails() {
  const { id } = useParams()

  const [destinations, setDestinations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [travelDate, setTravelDate] = useState('')
  const [travellers, setTravellers] = useState('2')
  const [duration, setDuration] = useState('3 Days / 2 Nights')
  const [preferences, setPreferences] = useState('')
  const [formError, setFormError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Fetch destination details from Django API
  useEffect(() => {
    let active = true

    const fetchDestinations = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await apiRequest('/destinations/')

        if (active) {
          setDestinations(data)
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load destination.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchDestinations()

    return () => {
      active = false
    }
  }, [])

  // Find destination from API
  const apiPlace = destinations.find(
    (item) => item.id === Number(id)
  )

  // Match additional information using destination name
  const extraDetails = apiPlace
    ? destinationDetails.find(
        (item) =>
          item.name.trim().toLowerCase() ===
          apiPlace.name.trim().toLowerCase()
      )
    : null

  // Combine API data and additional JSON information
  const place = apiPlace
    ? {
        id: apiPlace.id,
        name: apiPlace.name,
        location: [
          apiPlace.state,
          apiPlace.country,
        ].filter(Boolean).join(', '),
        image: apiPlace.image || '',
        description: apiPlace.description || '',
        price: Number(apiPlace.average_budget || 0),

        category: extraDetails?.category || '',
        region: extraDetails?.region || apiPlace.state || apiPlace.country,
        color: extraDetails?.color || '#e8eef3',

        attractions: extraDetails?.attractions || [],
        bestTime:
          extraDetails?.bestTime ||
          apiPlace.best_time_to_visit ||
          'Information not available',

        budget:
          extraDetails?.budget ||
          `Rs. ${Number(apiPlace.average_budget || 0).toLocaleString('en-IN')} per person`,

        travelInfo: extraDetails?.travelInfo || {
          reach: 'Information not available',
          stay: 'Information not available',
          tip: 'Explore the destination and plan your journey.',
        },
      }
    : null

  // Find related packages
  const keywords = place
    ? [
        ...place.name.split(' '),
        ...place.location.split(','),
      ]
        .map((word) => word.trim().toLowerCase())
        .filter((word) => word.length > 2 && word !== 'india')
    : []

  const related = place
    ? packages.filter((pkg) => {
        const packageInfo =
          `${pkg.title} ${pkg.location}`.toLowerCase()

        return keywords.some((keyword) =>
          packageInfo.includes(keyword)
        )
      })
    : []

  // Custom trip request
  const handleCustomTripSubmit = (e) => {
    e.preventDefault()

    setFormError('')
    setSuccessMessage('')

    try {
      const user = JSON.parse(
        localStorage.getItem('currentUser') || 'null'
      )

      if (!user?.email) {
        setFormError(
          'Please login before submitting a trip request.'
        )
        return
      }

      if (!travelDate) {
        setFormError(
          'Please select your preferred travel date.'
        )
        return
      }

      const selectedDate = new Date(`${travelDate}T00:00:00`)
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      if (selectedDate < today) {
        setFormError(
          'Please select a future travel date.'
        )
        return
      }

      const storageKey =
        `bookingRequests_${user.email.trim().toLowerCase()}`

      const savedBookings = JSON.parse(
        localStorage.getItem(storageKey) || '[]'
      )

      const existingBookings = Array.isArray(savedBookings)
        ? savedBookings
        : []

      const bookingId = Date.now()

      const booking = {
        id: bookingId,
        bookingReference: `PRV${bookingId}`,
        bookingType: 'Custom Trip Request',
        destinationId: place.id,
        destinationName: place.name,
        destinationLocation: place.location,
        estimatedPrice: Number(place.price) * Number(travellers),
        travelDate,
        travellers: Number(travellers),
        duration,
        preferences,
        name: user.name || 'Traveller',
        email: user.email,
        status: 'Pending',
        quotationStatus: 'Awaiting Admin Quotation',
        paymentStatus: 'Not Paid',
        paymentMethod: 'Not Selected',
        createdAt: new Date().toISOString(),
      }

      localStorage.setItem(
        storageKey,
        JSON.stringify([...existingBookings, booking])
      )

      setSuccessMessage(
        `Your trip request has been submitted successfully! Booking ID: ${booking.bookingReference}`
      )

      setTravelDate('')
      setTravellers('2')
      setDuration('3 Days / 2 Nights')
      setPreferences('')
    } catch {
      setFormError(
        'Unable to submit your request. Please try again.'
      )
    }
  }

  // Loading state
  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <p className="empty-text">
            Loading destination details...
          </p>
        </div>
      </section>
    )
  }

  // API error
  if (error) {
    return (
      <section className="section">
        <div className="container no-results">
          <h3>Unable to load destination</h3>
          <p>{error}</p>
          <Link to="/destinations" className="btn btn-primary">
            Back to Destinations
          </Link>
        </div>
      </section>
    )
  }

  // Destination not found
  if (!place) {
    return (
      <NotFound
        title="Destination not found"
        message="We could not find a destination with this link."
      />
    )
  }

  return (
    <>
      {/* DESTINATION HERO */}
      <section
        className="details-hero"
        style={{ background: place.color }}
      >
        <img
          src={place.image}
          alt={place.name}
          onError={(e) => {
            e.currentTarget.style.display = 'none'
          }}
        />

        <div className="details-overlay">
          <div className="container">
            <span className="details-badge">
              {place.category}
            </span>

            <h1>{place.name}</h1>
            <p>{place.location}</p>
          </div>
        </div>
      </section>

      {/* DESTINATION INFORMATION */}
      <section className="section">
        <div className="container details-layout">

          <div className="details-main">

            <Link to="/destinations" className="back-link">
              &larr; Back to Destinations
            </Link>

            <h2>About {place.name}</h2>
            <p>{place.description}</p>

            <div className="destination-extra">

              <h2>Top Attractions</h2>
              <ul>
                {place.attractions.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>

              <h2>Best Time to Visit</h2>
              <p>{place.bestTime}</p>

              <h2>Travel Information</h2>

              <p>
                <strong>How to Reach:</strong>{' '}
                {place.travelInfo.reach}
              </p>

              <p>
                <strong>Where to Stay:</strong>{' '}
                {place.travelInfo.stay}
              </p>

              <p>
                <strong>Travel Tip:</strong>{' '}
                {place.travelInfo.tip}
              </p>

              <h2>Estimated Budget</h2>
              <p>{place.budget}</p>

            </div>

            <div className="details-inquiry">
              <p>
                Interested in visiting {place.name}?
                Send us an inquiry and our team will help you plan your trip.
              </p>

              <a
                href="#custom-trip-request"
                className="btn btn-primary"
              >
                Plan Your Trip
              </a>
            </div>

          </div>

          {/* DESTINATION PRICE CARD */}
          <aside className="details-card">

            <p className="details-price-label">
              Estimated price
            </p>

            <p className="details-price">
              &#8377;{place.price.toLocaleString('en-IN')}
            </p>

            <p className="details-note">
              per person (sample estimate)
            </p>

            <ul className="facts">

              <li>
                <span>Category</span>
                <strong>{place.category}</strong>
              </li>

              <li>
                <span>Region</span>
                <strong>{place.region}</strong>
              </li>

              <li>
                <span>Location</span>
                <strong>{place.location}</strong>
              </li>

            </ul>

            <Link to="/contact" className="btn btn-primary">
              Send an Inquiry
            </Link>

          </aside>

        </div>
      </section>

      {/* CUSTOM TRIP REQUEST */}
      <section
        id="custom-trip-request"
        className="destination-request-section section"
      >
        <div className="container">

          <div className="destination-request-form">

            <div className="booking-card-heading">
              <span>PERSONALIZED TRAVEL PLANNING</span>
              <h2>Plan Your Custom Trip</h2>
              <p>
                Tell us your travel preferences for {place.name}.
                Our team will help you plan your journey.
              </p>
            </div>

            {formError && (
              <div className="form-error">
                {formError}
                {formError.includes('Please login') && (
                  <>
                    {' '}
                    <Link to="/user/login">Login here</Link>
                  </>
                )}
              </div>
            )}

            {successMessage && (
              <div className="destination-request-success">
                <p>{successMessage}</p>
                <Link to="/my-bookings">
                  View My Bookings
                </Link>
              </div>
            )}

            <form onSubmit={handleCustomTripSubmit}>

              <div className="form-group">
                <label htmlFor="travelDate">
                  Preferred Travel Date
                </label>
                <input
                  id="travelDate"
                  type="date"
                  value={travelDate}
                  min={new Date().toLocaleDateString('en-CA')}
                  onChange={(e) => setTravelDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="travellers">
                  Number of Travellers
                </label>
                <select
                  id="travellers"
                  value={travellers}
                  onChange={(e) => setTravellers(e.target.value)}
                  required
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((number) => (
                    <option key={number} value={number}>
                      {number} {number === 1 ? 'Person' : 'People'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="duration">
                  Trip Duration
                </label>
                <select
                  id="duration"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  required
                >
                  <option>2 Days / 1 Night</option>
                  <option>3 Days / 2 Nights</option>
                  <option>4 Days / 3 Nights</option>
                  <option>5 Days / 4 Nights</option>
                  <option>7 Days / 6 Nights</option>
                  <option>10 Days / 9 Nights</option>
                  <option>Custom Duration</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="preferences">
                  Travel Preferences / Special Requirements
                </label>
                <textarea
                  id="preferences"
                  rows="4"
                  placeholder="Mention your preferences, accommodation needs, or other requirements..."
                  value={preferences}
                  onChange={(e) => setPreferences(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary">
                Submit Trip Request
              </button>

            </form>

            <p className="destination-request-note">
              No payment is required now. Our team will review your request
              and provide a quotation.
            </p>

          </div>

        </div>
      </section>

      {/* RELATED PACKAGES */}
      {related.length > 0 && (
        <section className="section related">
          <div className="container">

            <h2 className="section-title">
              Packages including {place.name}
            </h2>

            <p className="section-subtitle">
              Explore trips that include this destination.
            </p>

            <PackageList packages={related} />

          </div>
        </section>
      )}
    </>
  )
}

export default DestinationDetails
