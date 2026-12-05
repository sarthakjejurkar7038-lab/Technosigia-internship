
import { useEffect, useState } from 'react'
import destinationsData from '../../data/destinations.json'
import { useActivity } from '../context/ActivityContext'

function ManageDestinations() {
  const { addActivity } = useActivity()

  const [destinations, setDestinations] = useState(() => {
    try {
      const saved = localStorage.getItem('adminDestinations')
      return saved ? JSON.parse(saved) : destinationsData
    } catch {
      return destinationsData
    }
  })

  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    location: '',
    category: '',
    region: '',
    price: ''
  })

  useEffect(() => {
    localStorage.setItem(
      'adminDestinations',
      JSON.stringify(destinations)
    )
  }, [destinations])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const closeForm = () => {
    setShowForm(false)
    setEditId(null)
    setFormData({
      name: '',
      location: '',
      category: '',
      region: '',
      price: ''
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (editId !== null) {
      setDestinations(prev =>
        prev.map(item =>
          item.id === editId
            ? { ...item, ...formData, price: Number(formData.price) }
            : item
        )
      )

      addActivity(`Destination updated: ${formData.name}`)
    } else {
      const newDestination = {
        id: Date.now(),
        ...formData,
        price: Number(formData.price),
        description: 'Explore this beautiful destination.',
        image: '',
        color: '#3867e8'
      }

      setDestinations(prev => [...prev, newDestination])
      addActivity(`New destination added: ${formData.name}`)
    }

    closeForm()
  }

  const handleEdit = (destination) => {
    setEditId(destination.id)

    setFormData({
      name: destination.name,
      location: destination.location,
      category: destination.category,
      region: destination.region,
      price: String(destination.price)
    })

    setShowForm(true)
  }

  const handleDelete = (id) => {
    const destination = destinations.find(item => item.id === id)

    if (window.confirm('Are you sure you want to delete this destination?')) {
      setDestinations(prev =>
        prev.filter(item => item.id !== id)
      )

      addActivity(`Destination deleted: ${destination.name}`)
    }
  }

  const filteredDestinations = destinations.filter(item =>
    `${item.name} ${item.category} ${item.location}`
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
          onClick={() => setShowForm(true)}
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
            {filteredDestinations.map(item => (
              <tr key={item.id}>
                <td><strong>{item.name}</strong></td>
                <td>{item.location}</td>
                <td>{item.category}</td>
                <td>{item.region}</td>
                <td>
                  ₹{Number(item.price).toLocaleString('en-IN')}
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
            ))}

            {filteredDestinations.length === 0 && (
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
              {editId !== null ? 'Edit Destination' : 'Add New Destination'}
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
                placeholder="Location"
                value={formData.location}
                onChange={handleChange}
                required
              />

              <input
                name="category"
                placeholder="Category"
                value={formData.category}
                onChange={handleChange}
                required
              />

              <input
                name="region"
                placeholder="Region"
                value={formData.region}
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

              <div className="form-buttons">
                <button type="submit" className="add-button">
                  {editId !== null ? 'Update Destination' : 'Save Destination'}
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

export default ManageDestinations
