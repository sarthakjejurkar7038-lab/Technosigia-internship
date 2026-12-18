
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useFavorites } from '../context/FavoritesContext'
import '../styles/cards.css'

const LIVE_IMAGE_BASE_URL = 'https://pravasio.onrender.com'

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

  // Handle destination image URLs
  const getImageUrl = () => {
    if (!image) return ''

    const imageUrl = image.trim()

    if (
      imageUrl.includes('localhost:5173') ||
      imageUrl.includes('127.0.0.1:5173')
    ) {
      return imageUrl.replace(
        /^https?:\/\/(localhost|127\.0\.0\.1):5173/,
        LIVE_IMAGE_BASE_URL
      )
    }

    if (imageUrl.startsWith('/')) {
      return `${LIVE_IMAGE_BASE_URL}${imageUrl}`
    }

    return imageUrl
  }

  const imageUrl = getImageUrl()
  console.log('Destination Image:', name, imageUrl)

  return (
    <article className="destination-card">

      {/* DESTINATION IMAGE */}
      <div className="card-image" style={{ background: color }}>

        {!imageFailed && imageUrl ? (
          <img
            src={imageUrl}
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
              &#8377;{Number(price || 0).toLocaleString('en-IN')}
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
