
import { useEffect, useState } from 'react'
import PackageList from '../components/PackageList'
import apiRequest from '../services/api'
import '../styles/pages.css'

function Packages() {
  const [maxPrice, setMaxPrice] = useState('all')
  const [duration, setDuration] = useState('all')
  const [sortOrder, setSortOrder] = useState('default')

  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // FETCH PACKAGES FROM DJANGO API
  useEffect(() => {
    let active = true

    const fetchPackages = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await apiRequest('/packages/')

        if (active) {
          const formattedPackages = data.map((item) => ({
            id: item.id,
            title: item.title,
            location: item.destination_name || item.destination,
            duration: item.duration || '',
            price: Number(item.price || 0),
            highlights: Array.isArray(item.inclusions)
              ? item.inclusions
              : typeof item.inclusions === 'string'
                ? item.inclusions.split('\n').filter(Boolean)
                : [],
            color: '#142b4a',
            popular: item.is_featured,
            image: item.image || '',
            available: item.is_active,
          }))

          setPackages(formattedPackages)
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load packages.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    fetchPackages()

    return () => {
      active = false
    }
  }, [])

  const filteredPackages = packages
    .filter((item) => {
      const priceMatch =
        maxPrice === 'all' ||
        Number(item.price) <= Number(maxPrice)

      const days = Number(
        item.duration.match(/\d+/)?.[0] || 0
      )

      const durationMatch =
        duration === 'all' ||
        days === Number(duration)

      const availableMatch = item.available !== false

      return priceMatch && durationMatch && availableMatch
    })
    .sort((a, b) => {
      if (sortOrder === 'low-high') {
        return a.price - b.price
      }

      if (sortOrder === 'high-low') {
        return b.price - a.price
      }

      return 0
    })

  const clearFilters = () => {
    setMaxPrice('all')
    setDuration('all')
    setSortOrder('default')
  }

  return (
    <section className="page-section packages-page">

      {/* PAGE HEADER */}
      <div className="packages-heading">
        <h1>Explore Our Tour Packages</h1>
        <p>
          Discover unforgettable journeys and find the perfect
          travel experience for your next adventure.
        </p>
      </div>

      {/* PACKAGE FILTERS */}
      <div className="package-filters">

        <div>
          <label htmlFor="maxPrice">Maximum Price</label>
          <select
            id="maxPrice"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          >
            <option value="all">All Prices</option>
            <option value="20000">Up to ₹20,000</option>
            <option value="30000">Up to ₹30,000</option>
            <option value="50000">Up to ₹50,000</option>
          </select>
        </div>

        <div>
          <label htmlFor="duration">Trip Duration</label>
          <select
            id="duration"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          >
            <option value="all">All Durations</option>
            <option value="4">4 Days</option>
            <option value="5">5 Days</option>
            <option value="6">6 Days</option>
            <option value="7">7 Days</option>
          </select>
        </div>

        <div>
          <label htmlFor="sortOrder">Sort By Price</label>
          <select
            id="sortOrder"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="default">Default</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
          </select>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={clearFilters}
        >
          Clear Filters
        </button>

      </div>

      {/* LOADING AND ERROR */}
      {loading ? (
        <p className="empty-text">Loading packages...</p>
      ) : error ? (
        <div className="no-results">
          <h3>Unable to load packages</h3>
          <p>{error}</p>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          {/* PACKAGE COUNT */}
          <p className="package-count">
            Showing {filteredPackages.length} of{' '}
            {packages.filter(item => item.available !== false).length}{' '}
            packages
          </p>

          {/* PACKAGE LIST */}
          {filteredPackages.length > 0 ? (
            <PackageList packages={filteredPackages} />
          ) : (
            <div className="no-results">
              <h3>No Packages Found</h3>
              <p>
                No packages match your selected filters.
                Try changing your price or duration.
              </p>

              <button
                type="button"
                className="btn btn-primary"
                onClick={clearFilters}
              >
                Reset Filters
              </button>
            </div>
          )}
        </>
      )}

    </section>
  )
}

export default Packages
