
import { useState } from 'react'
import packages from '../data/packages.json'
import PackageList from '../components/PackageList'
import '../styles/pages.css'

function Packages() {
  const [maxPrice, setMaxPrice] = useState('all')
  const [duration, setDuration] = useState('all')
  const [sortOrder, setSortOrder] = useState('default')

  let filteredPackages = packages.filter((item) => {
    const priceMatch =
      maxPrice === 'all' || item.price <= Number(maxPrice)

    const days = Number(item.duration.match(/\d+/)?.[0] || 0)

    const durationMatch =
      duration === 'all' || days === Number(duration)

    return priceMatch && durationMatch
  })

  if (sortOrder === 'low-high') {
    filteredPackages.sort((a, b) => a.price - b.price)
  } else if (sortOrder === 'high-low') {
    filteredPackages.sort((a, b) => b.price - a.price)
  }

  return (
    <section className="page-section packages-page">
      <h1>Tour Packages</h1>
      <p>Explore our exciting tour packages.</p>

      <div className="package-filters">
        <div>
          <label>Maximum Price</label>
          <select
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
          <label>Trip Duration</label>
          <select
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
          <label>Sort By Price</label>
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="default">Default</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
          </select>
        </div>
      </div>

      <p className="package-count">
  Showing {filteredPackages.length} packages
</p>

      <PackageList packages={filteredPackages} />
    </section>
  )
}

export default Packages
