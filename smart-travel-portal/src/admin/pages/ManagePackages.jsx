
import { useEffect, useState } from 'react'
import packagesData from '../../data/packages.json'
import { useActivity } from '../context/ActivityContext'

function ManagePackages() {
  const { addActivity } = useActivity()

  const [packages, setPackages] = useState(() => {
    try {
      const saved = localStorage.getItem('adminPackages')
      const data = saved ? JSON.parse(saved) : packagesData

      return data.map(item => ({
        ...item,
        available: item.available !== false
      }))
    } catch {
      return packagesData.map(item => ({
        ...item,
        available: true
      }))
    }
  })

  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)

  const [formData, setFormData] = useState({
    title: '',
    location: '',
    duration: '',
    price: '',
    popular: false,
    available: true
  })

  useEffect(() => {
    localStorage.setItem('adminPackages', JSON.stringify(packages))
  }, [packages])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    })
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
      available: true
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    if (editId !== null) {
      setPackages(prev =>
        prev.map(item =>
          item.id === editId
            ? {
                ...item,
                ...formData,
                price: Number(formData.price)
              }
            : item
        )
      )

      addActivity(`Travel package updated: ${formData.title}`)
    } else {
      const newPackage = {
        id: Date.now(),
        ...formData,
        price: Number(formData.price),
        color: 'linear-gradient(135deg, #3867e8, #7b2cbf)',
        highlights: []
      }

      setPackages(prev => [...prev, newPackage])

      addActivity(`New travel package added: ${formData.title}`)
    }

    closeForm()
  }

  const handleEdit = (item) => {
    setEditId(item.id)

    setFormData({
      title: item.title,
      location: item.location,
      duration: item.duration,
      price: String(item.price),
      popular: Boolean(item.popular),
      available: item.available !== false
    })

    setShowForm(true)
  }

  const handleDelete = (id) => {
    const selectedPackage = packages.find(item => item.id === id)

    if (window.confirm('Are you sure you want to delete this package?')) {
      setPackages(prev =>
        prev.filter(item => item.id !== id)
      )

      addActivity(`Travel package deleted: ${selectedPackage.title}`)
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
          onClick={() => setShowForm(true)}
        >
          + Add Package
        </button>
      </div>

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
            {filteredPackages.map(item => (
              <tr key={item.id}>
                <td><strong>{item.title}</strong></td>

                <td>{item.location}</td>

                <td>{item.duration}</td>

                <td>
                  ₹{Number(item.price).toLocaleString('en-IN')}
                </td>

                <td>
                  <span className={
                    item.available ? 'status-active' : 'status-inactive'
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
            ))}

            {filteredPackages.length === 0 && (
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
                placeholder="Destination"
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
                <button type="submit" className="add-button">
                  {editId !== null ? 'Update Package' : 'Save Package'}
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
