
import { useEffect, useState } from 'react'
import apiRequest from '../../services/api'
import { useActivity } from '../context/ActivityContext'

function ManageDestinations() {
  const { addActivity } = useActivity()

  const [destinations, setDestinations] = useState([])
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const initialForm = {
    name: '',
    location: '',
    category: '',
    region: '',
    price: '',
    image: ''
  }

  const [formData, setFormData] = useState(initialForm)

  // Fetch destinations from Django API
  const fetchDestinations = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await apiRequest('/destinations/', {
        isAdmin: true
      })

      setDestinations(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError(err.message || 'Failed to load destinations.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDestinations()
  }, [])

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const closeForm = () => {
    setShowForm(false)
    setEditId(null)
    setFormData(initialForm)
    setError('')
  }

  // Add or Update destination
  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')

      const payload = {
        name: formData.name.trim(),
        country: formData.location.trim(),
        state: formData.region.trim(),
        description: 'Explore this beautiful destination.',
        image: formData.image.trim(),
        average_budget: formData.price
          ? Number(formData.price)
          : null,
        is_featured: false,
        is_active: true
      }

      if (editId !== null) {
        await apiRequest(`/destinations/${editId}/`, {
          method: 'PATCH',
          isAdmin: true,
          body: JSON.stringify(payload)
        })

        addActivity(`Destination updated: ${formData.name}`)
      } else {
        await apiRequest('/destinations/', {
          method: 'POST',
          isAdmin: true,
          body: JSON.stringify(payload)
        })

        addActivity(`New destination added: ${formData.name}`)
      }

      await fetchDestinations()
      closeForm()

    } catch (err) {
      setError(err.message || 'Unable to save destination.')
    } finally {
      setSaving(false)
    }
  }

  // Edit destination
  const handleEdit = (destination) => {
    setEditId(destination.id)

    setFormData({
      name: destination.name || '',
      location: destination.country || '',
      category: '',
      region: destination.state || '',
      price: destination.average_budget ?? '',
      image: destination.image || ''
    })

    setShowForm(true)
    setError('')
  }

  // Delete destination
  const handleDelete = async (id) => {
    const destination = destinations.find(item => item.id === id)

    if (!window.confirm('Are you sure you want to delete this destination?')) {
      return
    }

    try {
      setError('')

      await apiRequest(`/destinations/${id}/`, {
        method: 'DELETE',
        isAdmin: true
      })

      addActivity(`Destination deleted: ${destination?.name}`)
      await fetchDestinations()

    } catch (err) {
      setError(err.message || 'Unable to delete destination.')
    }
  }

  const filteredDestinations = destinations.filter(item =>
    `${item.name} ${item.country} ${item.state}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="manage-page">

      <div className="manage-header">
        <div>
          <h2>Manage Destinations</h2>
          <p>Add, edit and manage travel destinations.</p>
        </div>

        <button
          className="add-button"
          onClick={() => {
            setEditId(null)
            setFormData(initialForm)
            setError('')
            setShowForm(true)
          }}
        >
          + Add Destination
        </button>
      </div>

      <div className="manage-toolbar">
        <input
          type="text"
          placeholder="Search destinations..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <span className="total-count">
          Total: {destinations.length}
        </span>
      </div>

      {error && (
        <p className="error-message">{error}</p>
      )}

      <div className="manage-table-wrapper">
        <table className="manage-table">
          <thead>
            <tr>
              <th>Destination</th>
              <th>Location</th>
              <th>Category</th>
              <th>Region</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6">Loading destinations...</td>
              </tr>
            ) : filteredDestinations.length > 0 ? (
              filteredDestinations.map(item => (
                <tr key={item.id}>
                  <td><strong>{item.name}</strong></td>
                  <td>{item.country}</td>
                  <td>—</td>
                  <td>{item.state || '—'}</td>
                  <td>
                    {item.average_budget != null
                      ? `₹${Number(item.average_budget).toLocaleString('en-IN')}`
                      : '—'}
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
                <td colSpan="6">No destinations found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="form-overlay">
          <div className="destination-form-card">

            <h3>
              {editId !== null
                ? 'Edit Destination'
                : 'Add New Destination'}
            </h3>

            <form onSubmit={handleSubmit}>
              <input
                name="name"
                placeholder="Destination Name"
                value={formData.name}
                onChange={handleChange}
                required
              />

              <input
                name="location"
                placeholder="Country"
                value={formData.location}
                onChange={handleChange}
                required
              />

              <input
                name="category"
                placeholder="Category (not saved yet)"
                value={formData.category}
                onChange={handleChange}
              />

              <input
                name="region"
                placeholder="State / Region"
                value={formData.region}
                onChange={handleChange}
              />

              <input
                name="price"
                type="number"
                min="0"
                placeholder="Average Budget"
                value={formData.price}
                onChange={handleChange}
              />

              <input
                name="image"
                type="url"
                placeholder="Destination Image URL"
                value={formData.image}
                onChange={handleChange}
              />

              <div className="form-buttons">
                <button
                  type="submit"
                  className="add-button"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editId !== null
                      ? 'Update Destination'
                      : 'Save Destination'}
                </button>

                <button
                  type="button"
                  className="cancel-button"
                  onClick={closeForm}
                  disabled={saving}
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

export default ManageDestinations
