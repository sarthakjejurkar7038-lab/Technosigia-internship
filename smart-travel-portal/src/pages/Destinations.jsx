
import { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import SearchFilters from '../components/SearchFilters'
import DestinationList from '../components/DestinationList'
import apiRequest from '../services/api'

const defaultFilters = {
  search: '',
  category: 'All',
  region: 'All',
  budget: 'all',
}

function Destinations() {
  const [filters, setFilters] = useState(defaultFilters)
  const [destinations, setDestinations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // FETCH DESTINATIONS FROM DJANGO API
  useEffect(() => {
    let active = true

    const fetchDestinations = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await apiRequest('/destinations/')

        if (active) {
          const formattedDestinations = data.map((item) => ({
            id: item.id,
            name: item.name,
            image: item.image_url || '',
            location: [item.state, item.country]
              .filter(Boolean)
              .join(', '),
            description: item.description || '',
            price: Number(item.average_budget || 0),
            color: '#e8eef3',
            region: item.state || item.country || 'Other',
            category: item.category || '',
          }))

          setDestinations(formattedDestinations)
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load destinations.')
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

  const categories = [
    'All',
    ...new Set(
      destinations.map((d) => d.category).filter(Boolean)
    ),
  ]

  const regions = [
    'All',
    ...new Set(
      destinations.map((d) => d.region).filter(Boolean)
    ),
  ]

  const handleChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
    })
  }

  const clearFilters = () => {
    setFilters(defaultFilters)
  }

  const text = filters.search.trim().toLowerCase()

  const filtered = destinations.filter((place) => {
    const matchesSearch =
      place.name.toLowerCase().includes(text) ||
      place.location.toLowerCase().includes(text)

    const matchesCategory =
      filters.category === 'All' ||
      place.category === filters.category

    const matchesRegion =
      filters.region === 'All' ||
      place.region === filters.region

    const matchesBudget =
      filters.budget === 'all' ||
      place.price <= Number(filters.budget)

    return (
      matchesSearch &&
      matchesCategory &&
      matchesRegion &&
      matchesBudget
    )
  })

  return (
    <>
      <PageHeader
        title="Explore Destinations"
        subtitle="Find your next favourite place to visit"
      />

      <section className="section">
        <div className="container">

          <SearchFilters
            filters={filters}
            onChange={handleChange}
            onClear={clearFilters}
            categories={categories}
            regions={regions}
          />

          {loading ? (
            <p className="empty-text">
              Loading destinations...
            </p>
          ) : error ? (
            <div className="no-results">
              <h3>Unable to load destinations</h3>
              <p>{error}</p>
              <button
                className="btn btn-primary"
                onClick={() => window.location.reload()}
              >
                Try Again
              </button>
            </div>
          ) : (
            <>
              <p className="result-count">
                Showing {filtered.length} of {destinations.length} destinations
              </p>

              {filtered.length > 0 ? (
                <DestinationList destinations={filtered} />
              ) : (
                <div className="no-results">
                  <h3>No destinations found</h3>
                  <p>
                    Try a different name or location, or change the filters.
                  </p>

                  <button
                    className="btn btn-primary"
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </>
          )}

        </div>
      </section>
    </>
  )
}

export default Destinations
