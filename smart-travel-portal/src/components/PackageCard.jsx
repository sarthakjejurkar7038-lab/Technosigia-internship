
import { useState } from 'react'
import { Link } from 'react-router-dom'
import '../styles/cards.css'

function PackageCard({
  id,
  title,
  location,
  duration,
  price,
  highlights = [],
  color,
  popular,
  image,
}) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <article className="package-card">

      {/* PACKAGE IMAGE */}
      {image && !imageFailed && (
        <div className="package-card-image">
          <img
            src={image}
            alt={title}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        </div>
      )}

      {/* PACKAGE HEADER */}
      <div
        className="package-top"
        style={{ background: color || '#142b4a' }}
      >

        {popular && (
          <span className="badge">
            Most Popular
          </span>
        )}

        <h3>{title}</h3>
        <p>{location}</p>

      </div>

      {/* PACKAGE INFORMATION */}
      <div className="package-body">

        <p className="package-duration">
          {duration}
        </p>

        {/* PACKAGE HIGHLIGHTS */}
        {highlights.length > 0 && (
          <ul className="package-list">
            {highlights.map((item, index) => (
              <li key={`${item}-${index}`}>
                {item}
              </li>
            ))}
          </ul>
        )}

        {/* PRICE AND DETAILS */}
        <div className="package-footer">

          <div className="card-price">
            <span>Starting from</span>

            <strong>
              &#8377;{Number(price).toLocaleString('en-IN')}
            </strong>
          </div>

          <Link
            to={`/packages/${id}`}
            className="btn btn-primary btn-small"
            aria-label={`View details of ${title}`}
          >
            View Details
          </Link>

        </div>

      </div>

    </article>
  )
}

export default PackageCard
