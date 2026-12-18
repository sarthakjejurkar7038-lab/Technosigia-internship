
import PackageCard from './PackageCard'
import '../styles/cards.css'

function PackageList({ packages }) {
  if (!packages || packages.length === 0) {
    return <p className="empty-text">No packages found.</p>
  }

  return (
    <div className="package-list-grid">
      {packages.map((item) => (
        <PackageCard
          key={item.id}
          id={item.id}
          title={item.title}
          location={item.location}
          duration={item.duration}
          price={item.price}
          highlights={item.highlights}
          color={item.color}
          popular={item.popular}
          image={item.image || item.images?.[0] || ''}
        />
      ))}
    </div>
  )
}

export default PackageList
