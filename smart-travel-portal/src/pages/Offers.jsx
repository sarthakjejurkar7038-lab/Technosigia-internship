
import { useEffect, useState } from 'react'
import apiRequest from '../services/api'
import '../styles/pages.css'

function Offers() {
  const [offers, setOffers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    const loadOffers = async () => {
      try {
        const data = await apiRequest('/offers/')

        if (active) {
          const availableOffers = Array.isArray(data)
            ? data
            : data.results || []

          setOffers(availableOffers)
          setError('')
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load offers.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadOffers()

    return () => {
      active = false
    }
  }, [])

  return (
    <div className="offers-page">

      <section className="my-bookings-hero">
        <div className="container">
          <span>EXCLUSIVE TRAVEL DEALS</span>
          <h1>Offers & Promotions</h1>
          <p>
            Explore exciting travel deals and save on your next journey.
          </p>
        </div>
      </section>

      <section className="my-bookings-content">
        <div className="container">

          <div className="my-bookings-heading">
            <div>
              <h2>Available Offers</h2>
              <p>Discover special discounts for your next adventure.</p>
            </div>
          </div>

          {loading && <p>Loading offers...</p>}

          {error && (
            <div className="booking-message error" role="alert">
              {error}
            </div>
          )}

          {!loading && !error && offers.length === 0 && (
            <div className="my-bookings-empty">
              <div className="empty-icon">%</div>
              <h2>No Offers Available</h2>
              <p>
                There are no active offers at the moment.
                Please check again later.
              </p>
            </div>
          )}

          {!loading && !error && offers.length > 0 && (
            <div className="my-bookings-list">

              {offers.map((offer) => (
                <article className="my-booking-card" key={offer.id}>

                  <div className="my-booking-top">
                    <div>
                      <span className="my-booking-label">
                        SPECIAL TRAVEL OFFER
                      </span>

                      <h3>{offer.title}</h3>

                      <p>
                        Valid Until: {new Date(
                          `${offer.validity}T00:00:00`
                        ).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </p>
                    </div>

                    <span className="my-booking-status confirmed">
                      {offer.discount}% OFF
                    </span>
                  </div>

                  <div className="my-booking-details">
                    <div>
                      <span>Discount</span>
                      <strong className="my-booking-price">
                        {offer.discount}%
                      </strong>
                    </div>

                    <div>
                      <span>Offer Status</span>
                      <strong>Active</strong>
                    </div>
                  </div>

                </article>
              ))}

            </div>
          )}

        </div>
      </section>

    </div>
  )
}

export default Offers
