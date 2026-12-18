
import packages from '../data/packages.json'
import { Link } from 'react-router-dom'
import destinations from '../data/destinations.json'
import tajMahal from '../assets/taj-mahal.jpg'
import '../styles/home.css'

function Home() {
  const featured = destinations.slice(0, 4)
  const popularPackages = packages.filter((pkg) => pkg.popular)

  const overlay =
    'linear-gradient(to right, rgba(10, 31, 51, 0.88), rgba(10, 31, 51, 0.25)), linear-gradient(to top, rgba(10, 31, 51, 0.55), transparent)'

  const heroStyle = {
    backgroundImage: `${overlay}, url(${tajMahal})`,
  }

  return (
    <>
      {/* HERO SECTION */}
      <section className="hero" style={heroStyle}>
        <div className="container hero-content">
          <span className="hero-tag">DISCOVER • EXPLORE • EXPERIENCE</span>

          <h1>
            Your Journey,
            <br />
            Our Passion.
          </h1>

          <p className="hero-text">
            Discover incredible destinations, explore curated travel
            packages and create memories that last a lifetime.
          </p>

          <div className="hero-buttons">
            <Link to="/destinations" className="btn btn-primary">
              Explore Destinations →
            </Link>

            <Link to="/packages" className="btn btn-outline">
              View Packages
            </Link>
          </div>

          <div className="hero-trust">
            <span>✦ Handpicked Destinations</span>
            <span>✦ Memorable Experiences</span>
          </div>
        </div>
      </section>

      {/* TRAVEL SUMMARY */}
      <section className="summary-section">
        <div className="container summary-grid">
          <div className="summary-item">
            <h2>{destinations.length}+</h2>
            <p>Beautiful Destinations</p>
          </div>

          <div className="summary-item">
            <h2>{packages.length}+</h2>
            <p>Travel Packages</p>
          </div>

          <div className="summary-item">
            <h2>6+</h2>
            <p>Travel Experiences</p>
          </div>
        </div>
      </section>

      {/* POPULAR DESTINATIONS */}
      <section className="section">
        <div className="container">
          <div className="home-section-heading">
            <span className="section-eyebrow">FIND YOUR NEXT ESCAPE</span>
            <h2 className="section-title">Popular Destinations</h2>
            <p className="section-subtitle">
              Explore India's most beautiful places and find your next
              unforgettable journey.
            </p>
          </div>

          <div className="card-grid">
            {featured.map((place) => (
              <Link
                to={`/destinations/${place.id}`}
                className="dest-card"
                key={place.id}
                style={{
                  backgroundImage: `linear-gradient(to top, rgba(8, 25, 42, 0.9), rgba(8, 25, 42, 0.05)), url(${place.image})`,
                }}
              >
                <div className="dest-info">
                  <span className="dest-category">{place.category}</span>
                  <h3>{place.name}</h3>
                  <p>{place.location}</p>
                  <span className="dest-explore">Explore Destination →</span>
                </div>
              </Link>
            ))}
          </div>

          <div className="home-center-btn">
            <Link to="/destinations" className="btn btn-primary">
              Discover All Destinations
            </Link>
          </div>
        </div>
      </section>

      {/* TRAVEL CATEGORIES */}
      <section className="section category-section">
        <div className="container">
          <div className="home-section-heading">
            <span className="section-eyebrow">TRAVEL YOUR WAY</span>
            <h2 className="section-title">Explore By Category</h2>
            <p className="section-subtitle">
              Choose the experience that matches your travel dreams.
            </p>
          </div>

          <div className="category-grid">
            <Link to="/destinations" className="category-card">
              <span className="category-icon">🏰</span>
              <h3>Heritage</h3>
              <p>Discover India's forts, palaces and rich history.</p>
            </Link>

            <Link to="/destinations" className="category-card">
              <span className="category-icon">🏖️</span>
              <h3>Beach</h3>
              <p>Relax by beautiful beaches and coastal escapes.</p>
            </Link>

            <Link to="/destinations" className="category-card">
              <span className="category-icon">🏔️</span>
              <h3>Mountain</h3>
              <p>Experience breathtaking mountains and valleys.</p>
            </Link>

            <Link to="/destinations" className="category-card">
              <span className="category-icon">🌿</span>
              <h3>Nature</h3>
              <p>Reconnect with nature and peaceful landscapes.</p>
            </Link>
          </div>
        </div>
      </section>

      {/* POPULAR PACKAGES */}
      <section className="section">
        <div className="container">
          <div className="home-section-heading">
            <span className="section-eyebrow">TRAVEL MADE EASY</span>
            <h2 className="section-title">Popular Tour Packages</h2>
            <p className="section-subtitle">
              Carefully planned journeys for your perfect holiday.
            </p>
          </div>

          <div className="package-grid">
            {popularPackages.map((pkg) => (
              <Link
                to={`/packages/${pkg.id}`}
                className="package-card"
                key={pkg.id}
                style={{ background: pkg.color }}
              >
                <div className="package-content">
                  <span className="package-label">POPULAR PACKAGE</span>
                  <h3>{pkg.title}</h3>
                  <p className="package-location">📍 {pkg.location}</p>

                  <div className="package-duration">
                    <span>◷ {pkg.duration}</span>
                  </div>

                  <div className="package-bottom">
                    <div>
                      <small>Starting from</small>
                      <strong>₹{pkg.price.toLocaleString('en-IN')}</strong>
                    </div>
                    <span className="package-arrow">→</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="home-center-btn">
            <Link to="/packages" className="btn btn-primary">
              View All Packages
            </Link>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="section why">
        <div className="container">
          <div className="home-section-heading">
            <span className="section-eyebrow">THE PRAVASIO EXPERIENCE</span>
            <h2 className="section-title">Why Choose Us</h2>
            <p className="section-subtitle">
              Everything you need for a smooth and memorable journey.
            </p>
          </div>

          <div className="features">
            <div className="feature">
              <div className="feature-number">01</div>
              <h3>Handpicked Destinations</h3>
              <p>
                Explore carefully selected destinations for unforgettable
                travel experiences.
              </p>
            </div>

            <div className="feature">
              <div className="feature-number">02</div>
              <h3>Value For Money</h3>
              <p>
                Find thoughtfully planned packages that suit different
                budgets and travel styles.
              </p>
            </div>

            <div className="feature">
              <div className="feature-number">03</div>
              <h3>Easy Trip Planning</h3>
              <p>
                Explore destinations, save your favourites and send travel
                enquiries with ease.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="cta">
        <div className="cta-content">
          <span className="section-eyebrow">YOUR NEXT ADVENTURE AWAITS</span>
          <h2>Every Journey Begins Here.</h2>
          <p>
            Let Pravasio help you discover new places and create
            unforgettable memories.
          </p>

          <Link to="/contact" className="btn btn-primary">
            Plan Your Journey →
          </Link>
        </div>
      </section>
    </>
  )
}

export default Home
