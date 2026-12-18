
import { useEffect, useState } from 'react'
import { useActivity } from '../context/ActivityContext'
import apiRequest from '../../services/api'

function ManagePackages() {
  const { addActivity } = useActivity()

  const [packages, setPackages] = useState([])
  const [destinations, setDestinations] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    location: '',
    duration: '',
    price: '',
    popular: false,
    available: true,
    image: ''
  })

  // Load packages and destinations from PostgreSQL
  const fetchData = async () => {
    try {
      setError('')

      const [packageData, destinationData] = await Promise.all([
        apiRequest('/packages/', { isAdmin: true }),
        apiRequest('/destinations/', { isAdmin: true })
      ])

      const packageList = Array.isArray(packageData)
        ? packageData
        : packageData.results || []

      const destinationList = Array.isArray(destinationData)
        ? destinationData
        : destinationData.results || []

      setDestinations(destinationList)

      const formattedPackages = packageList.map(item => {
        const destination = destinationList.find(
          dest => String(dest.id) === String(item.destination)
        )

        return {
          ...item,
          location: destination
            ? destination.name
            : item.destination_name || 'Unknown Destination',
          image: item.image || '',
          popular: Boolean(item.is_featured),
          available: item.is_active !== false
        }
      })

      setPackages(formattedPackages)
    } catch (err) {
      setError(err.message || 'Unable to load packages.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const closeForm = () => {
    setShowForm(false)
    setEditId(null)

    setFormData({
      title: '',
      location: '',
      duration: '',
      price: '',
      popular: false,
      available: true,
      image: ''
    })

    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')

      const selectedDestination = destinations.find(
        item =>
          item.name.trim().toLowerCase() ===
          formData.location.trim().toLowerCase()
      )

      if (!selectedDestination) {
        setError('Destination not found. Enter an existing destination name.')
        return
      }

      const existingPackage = packages.find(
        item => String(item.id) === String(editId)
      )

      const payload = {
        title: formData.title.trim(),
        destination: selectedDestination.id,
        description:
          existingPackage?.description ||
          'Explore this beautiful destination with Pravasio.',
        duration: formData.duration.trim(),
        price: Number(formData.price),
        category: existingPackage?.category || 'Weekend',
        image: formData.image.trim(),
        inclusions: existingPackage?.inclusions || '',
        exclusions: existingPackage?.exclusions || '',
        is_featured: formData.popular,
        is_active: formData.available
      }

      if (editId !== null) {
        await apiRequest(`/packages/${editId}/`, {
          method: 'PATCH',
          isAdmin: true,
          body: JSON.stringify(payload)
        })

        addActivity(`Travel package updated: ${formData.title}`)
      } else {
        await apiRequest('/packages/', {
          method: 'POST',
          isAdmin: true,
          body: JSON.stringify(payload)
        })

        addActivity(`New travel package added: ${formData.title}`)
      }

      await fetchData()
      closeForm()
    } catch (err) {
      setError(err.message || 'Unable to save package.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (item) => {
    setEditId(item.id)

    setFormData({
      title: item.title || '',
      location: item.location || '',
      duration: item.duration || '',
      price: String(item.price ?? ''),
      popular: Boolean(item.is_featured),
      available: item.is_active !== false,
      image: item.image || ''
    })

    setError('')
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    const selectedPackage = packages.find(
      item => String(item.id) === String(id)
    )

    if (!selectedPackage) return

    if (window.confirm('Are you sure you want to delete this package?')) {
      try {
        setError('')

        await apiRequest(`/packages/${id}/`, {
          method: 'DELETE',
          isAdmin: true
        })

        addActivity(`Travel package deleted: ${selectedPackage.title}`)
        await fetchData()
      } catch (err) {
        setError(err.message || 'Unable to delete package.')
      }
    }
  }

  const filteredPackages = packages.filter(item =>
    `${item.title} ${item.location}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="manage-page">

      <div className="manage-header">
        <div>
          <h2>Manage Travel Packages</h2>
          <p>Add, edit and manage all travel packages.</p>
        </div>

        <button
          className="add-button"
          onClick={() => {
            setError('')
            setShowForm(true)
          }}
        >
          + Add Package
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="manage-toolbar">
        <input
          type="text"
          placeholder="Search packages..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <span className="total-count">
          Total: {packages.length}
        </span>
      </div>

      <div className="manage-table-wrapper">
        <table className="manage-table">
          <thead>
            <tr>
              <th>Package Name</th>
              <th>Destination</th>
              <th>Duration</th>
              <th>Price</th>
              <th>Availability</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6">Loading packages...</td>
              </tr>
            ) : filteredPackages.length > 0 ? (
              filteredPackages.map(item => (
                <tr key={item.id}>
                  <td><strong>{item.title}</strong></td>
                  <td>{item.location}</td>
                  <td>{item.duration}</td>
                  <td>
                    ₹{Number(item.price).toLocaleString('en-IN')}
                  </td>

                  <td>
                    <span className={
                      item.available
                        ? 'status-active'
                        : 'status-inactive'
                    }>
                      {item.available ? 'Available' : 'Unavailable'}
                    </span>
                  </td>

                  <td>
                    <div className="table-actions">
                      <button
                        className="edit-button"
                        onClick={() => handleEdit(item)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDelete(item.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6">No packages found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="form-overlay">
          <div className="destination-form-card">

            <h3>
              {editId !== null ? 'Edit Package' : 'Add New Package'}
            </h3>

            <form onSubmit={handleSubmit}>

              <input
                name="title"
                placeholder="Package Name"
                value={formData.title}
                onChange={handleChange}
                required
              />

              <input
                name="location"
                placeholder="Destination (existing destination name)"
                value={formData.location}
                onChange={handleChange}
                required
              />

              <input
                name="duration"
                placeholder="Duration (e.g. 5 Days / 4 Nights)"
                value={formData.duration}
                onChange={handleChange}
                required
              />

              <input
                name="price"
                type="number"
                min="0"
                placeholder="Price"
                value={formData.price}
                onChange={handleChange}
                required
              />

              <input
                name="image"
                type="url"
                placeholder="Package Image URL"
                value={formData.image}
                onChange={handleChange}
              />

              <label className="popular-checkbox">
                <input
                  type="checkbox"
                  name="popular"
                  checked={formData.popular}
                  onChange={handleChange}
                />
                Mark as popular package
              </label>

              <label className="popular-checkbox">
                <input
                  type="checkbox"
                  name="available"
                  checked={formData.available}
                  onChange={handleChange}
                />
                Package Available
              </label>

              <div className="form-buttons">
                <button
                  type="submit"
                  className="add-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editId !== null
                      ? 'Update Package'
                      : 'Save Package'}
                </button>

                <button
                  type="button"
                  className="cancel-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  )
}

export default ManagePackages
