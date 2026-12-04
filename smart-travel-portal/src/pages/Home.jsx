import packages from '../data/packages.json'
import { Link } from 'react-router-dom'
import destinations from '../data/destinations.json'
import tajMahal from '../assets/taj-mahal.jpg'
import '../styles/home.css'

function Home() {
  const featured = destinations.slice(0, 4)

  const popularPackages = packages.filter((pkg) => pkg.popular)
  const overlay =
    'linear-gradient(to top, rgba(15,42,67,0.92), ' +
    'rgba(15,42,67,0.35) 55%, rgba(15,42,67,0.1))'
  const heroStyle = { backgroundImage: `${overlay}, url(${tajMahal})` }

  return (
    <>
      {/* HERO BANNER */}
      <section className="hero" style={heroStyle}>
        <div className="container">
          <p className="hero-tag">Explore the world with us</p>
          <h1>Discover Incredible Destinations</h1>
          <p className="hero-text">
            Browse handpicked places, compare tour packages and plan your
            perfect trip, all in one place.
          </p>
          <div className="hero-buttons">
            <Link to="/destinations" className="btn btn-primary">
              Explore Destinations
            </Link>
            <Link to="/packages" className="btn btn-outline">
              View Packages
            </Link>
          </div>
        </div>
      </section>



  {/* TRAVEL SUMMARY */}
<section className="section">
  <div className="container">
    <div className="features">
      <div className="feature">
        <div className="feature-number">{destinations.length}</div>
        <h3>Total Destinations</h3>
      </div>

      <div className="feature">
        <div className="feature-number">{packages.length}</div>
        <h3>Available Packages</h3>
      </div>
    </div>
  </div>
</section>

      {/* POPULAR DESTINATIONS */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Popular Destinations</h2>
          <p className="section-subtitle">
            Places our travellers love the most
          </p>
          <div className="card-grid">
            {featured.map((place) => (
                        <Link
                to={`/destinations/${place.id}`}
                className="dest-card"
                key={place.id}
                style={{ background: place.color }}
              >
                <div className="dest-info">
                  <h3>{place.name}</h3>
                  <p>{place.location}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>


{/* TRAVEL CATEGORIES */}
<section className="section">
  <div className="container">
    <h2 className="section-title">Explore By Category</h2>
    <p className="section-subtitle">
      Choose your favourite type of destination
    </p>

    <div className="features">
      <Link to="/destinations" className="feature">
        <h3>🏰 Heritage</h3>
        <p>Explore forts, palaces and historical places.</p>
      </Link>

      <Link to="/destinations" className="feature">
        <h3>🏖️ Beach</h3>
        <p>Enjoy beautiful beaches and relaxing holidays.</p>
      </Link>

      <Link to="/destinations" className="feature">
        <h3>🏔️ Adventure</h3>
        <p>Discover mountains and exciting adventures.</p>
      </Link>
    </div>
  </div>
</section>

{/* POPULAR PACKAGES */}
<section className="section">
  <div className="container">
    <h2 className="section-title">Popular Tour Packages</h2>
    <p className="section-subtitle">
      Explore our most popular travel packages
    </p>

    <div className="card-grid">
      {popularPackages.map((pkg) => (
        <Link
          to={`/packages/${pkg.id}`}
          className="dest-card"
          key={pkg.id}
          style={{ background: pkg.color }}
        >
          <div className="dest-info">
            <h3>{pkg.title}</h3>
            <p>{pkg.location}</p>
            <p>{pkg.duration}</p>
            <strong>₹{pkg.price.toLocaleString('en-IN')}</strong>
          </div>
        </Link>
      ))}
    </div>

    <div className="hero-buttons">
      <Link to="/packages" className="btn btn-primary">
        View All Packages
      </Link>
    </div>
  </div>
</section>


{/* SPECIAL OFFER */}
<section className="cta">
  <h2>Plan Your Dream Vacation Today!</h2>
  <p>
    Explore amazing destinations and find the perfect package
    for your next adventure.
  </p>
  <Link to="/packages" className="btn btn-primary">
    Explore Offers
  </Link>
</section>

      {/* WHY CHOOSE US */}
      <section className="section why">
        <div className="container">
          <h2 className="section-title">Why Choose Us</h2>
          <p className="section-subtitle">
            Travel planning made simple and stress-free
          </p>
          <div className="features">
            <div className="feature">
              <div className="feature-number">1</div>
              <h3>Handpicked Destinations</h3>
              <p>Every place is carefully selected for quality and experience.</p>
            </div>
            <div className="feature">
              <div className="feature-number">2</div>
              <h3>Best Value Packages</h3>
              <p>Affordable tour packages for every budget and travel style.</p>
            </div>
            <div className="feature">
              <div className="feature-number">3</div>
              <h3>Easy Trip Planning</h3>
              <p>Save favorites and send an inquiry in just a few clicks.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="cta">
        <h2>Ready for your next adventure?</h2>
        <p>Tell us where you want to go and we will help you plan it.</p>
        <Link to="/contact" className="btn btn-primary">
          Send an Inquiry
        </Link>
      </section>
    </>
  )
}

export default Home