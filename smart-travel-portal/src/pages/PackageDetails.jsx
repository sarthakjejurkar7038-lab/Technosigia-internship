
import { useParams, Link } from 'react-router-dom'
import packages from '../data/packages.json'
import '../styles/pages.css'

function PackageDetails() {
  const { id } = useParams()

  const selectedPackage = packages.find(
    (item) => item.id === Number(id)
  )

  if (!selectedPackage) {
    return (
     <section className="page-section package-details-page">
        <h2>Package Not Found</h2>
        <Link to="/packages">Back to Packages</Link>
      </section>
    )
  }

  return (
    <section className="page-section package-details-page">
      <div className="package-details">
        <Link to="/packages" className="back-link">
          ← Back to Packages
        </Link>

        <h1>{selectedPackage.title}</h1>
        <p>{selectedPackage.location}</p>

        {selectedPackage.popular && (
          <span className="badge">Most Popular</span>
        )}

        <h3>Package Information</h3>
        <p>Duration: {selectedPackage.duration}</p>
        <h2>
          ₹{selectedPackage.price.toLocaleString('en-IN')}
        </h2>

        <h3>Highlights</h3>
        <ul>
          {selectedPackage.highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <Link to="/contact" className="btn btn-primary">
          Enquire Now
        </Link>
      </div>
    </section>
  )
}

export default PackageDetails
