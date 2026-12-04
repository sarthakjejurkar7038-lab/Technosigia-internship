
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import DestinationList from '../components/DestinationList'
import { useFavorites } from '../context/FavoritesContext'
import destinations from '../data/destinations.json'
import '../styles/pages.css'

function Favorites() {
  const { favorites } = useFavorites()

  const favoriteDestinations = destinations.filter((destination) =>
    favorites.includes(destination.id)
  )

  return (
    <>
      <PageHeader
        title="My Favorites"
        subtitle="Destinations you have saved for later"
      />

      <section className="section">
        <div className="container">
          {favoriteDestinations.length === 0 ? (
            <div className="empty-state">
              <h3>No favorites yet ❤️</h3>
              <p>
                You haven't saved any destinations yet.
                Explore destinations and add your favorites!
              </p>
              <Link to="/destinations" className="btn btn-primary">
                Explore Destinations
              </Link>
            </div>
          ) : (
            <>
              <p className="favorite-count">
                You have saved {favoriteDestinations.length} destination(s).
              </p>

              <DestinationList destinations={favoriteDestinations} />
            </>
          )}
        </div>
      </section>
    </>
  )
}

export default Favorites
