
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useFavorites } from '../context/FavoritesContext'
import '../styles/cards.css'

function DestinationCard({
  id,
  name,
  image,
  location,
  description,
  price,
  color,
}) {
  const [imageFailed, setImageFailed] = useState(false)

  const { toggleFavorite, isFavorite } = useFavorites()
  const favorite = isFavorite(id)

  return (
    <article className="destination-card">

      {/* DESTINATION IMAGE */}
      <div className="card-image" style={{ background: color }}>

        {!imageFailed ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="card-fallback">{name}</span>
        )}

        {/* FAVORITE BUTTON */}
        <button
          type="button"
          className="favorite-btn"
          onClick={() => toggleFavorite(id)}
          aria-label={
            favorite
              ? `Remove ${name} from favorites`
              : `Add ${name} to favorites`
          }
          aria-pressed={favorite}
        >
          {favorite ? '❤️' : '♡'}
        </button>

      </div>

      {/* DESTINATION INFORMATION */}
      <div className="card-body">

        <p className="card-location">{location}</p>

        <h3 className="card-title">{name}</h3>

        <p className="card-text">{description}</p>

        {/* PRICE AND DETAILS */}
        <div className="card-footer">

          <div className="card-price">
            <span>Estimated price</span>

            <strong>
              &#8377;{price.toLocaleString('en-IN')}
            </strong>
          </div>

          <Link
            to={`/destinations/${id}`}
            className="btn btn-primary btn-small"
          >
            View Details
          </Link>

        </div>

      </div>

    </article>
  )
}

export default DestinationCard
