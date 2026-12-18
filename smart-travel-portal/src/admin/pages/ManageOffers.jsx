
import { useEffect, useState } from 'react'
import { useActivity } from '../context/ActivityContext'
import apiRequest from '../../services/api'

function ManageOffers() {
  const { addActivity } = useActivity()

  const [offers, setOffers] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    title: '',
    discount: '',
    validity: ''
  })

  const today = new Date().toLocaleDateString('en-CA')

  const loadOffers = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await apiRequest('/offers/', {
        isAdmin: true
      })

      setOffers(Array.isArray(data) ? data : data.results || [])
    } catch (err) {
      setError(err.message || 'Failed to load offers.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOffers()
  }, [])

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
      title: '',
      discount: '',
      validity: ''
    })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const offerTitle = formData.title.trim()
    const discount = Number(formData.discount)

    if (!offerTitle) {
      setError('Please enter an offer title.')
      return
    }

    if (!Number.isInteger(discount) || discount < 1 || discount > 100) {
      setError('Discount must be between 1 and 100.')
      return
    }

    if (!formData.validity || formData.validity < today) {
      setError('Please select a valid future date.')
      return
    }

    try {
      setSaving(true)
      setError('')

      const payload = {
        title: offerTitle,
        discount,
        validity: formData.validity
      }

      if (editId !== null) {
        await apiRequest(`/offers/${editId}/`, {
          method: 'PATCH',
          isAdmin: true,
          body: JSON.stringify(payload)
        })

        addActivity(`Offer updated: ${offerTitle}`)
      } else {
        await apiRequest('/offers/', {
          method: 'POST',
          isAdmin: true,
          body: JSON.stringify(payload)
        })

        addActivity(`New offer added: ${offerTitle}`)
      }

      closeForm()
      await loadOffers()
    } catch (err) {
      setError(err.message || 'Failed to save offer.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (offer) => {
    setEditId(offer.id)

    setFormData({
      title: offer.title,
      discount: String(offer.discount),
      validity: offer.validity
    })

    setError('')
    setShowForm(true)
  }

  const toggleStatus = async (offer) => {
    try {
      setError('')

      const newStatus = !offer.active

      await apiRequest(`/offers/${offer.id}/`, {
        method: 'PATCH',
        isAdmin: true,
        body: JSON.stringify({
          active: newStatus
        })
      })

      addActivity(
        `Offer ${newStatus ? 'activated' : 'deactivated'}: ${offer.title}`
      )

      await loadOffers()
    } catch (err) {
      setError(err.message || 'Failed to update offer status.')
    }
  }

  const handleDelete = async (id) => {
    const selectedOffer = offers.find(offer => offer.id === id)

    if (!selectedOffer) return

    if (window.confirm('Are you sure you want to delete this offer?')) {
      try {
        setError('')

        await apiRequest(`/offers/${id}/`, {
          method: 'DELETE',
          isAdmin: true
        })

        addActivity(`Offer deleted: ${selectedOffer.title}`)
        await loadOffers()
      } catch (err) {
        setError(err.message || 'Failed to delete offer.')
      }
    }
  }

  return (
    <div className="manage-page">

      <div className="manage-header">
        <div>
          <h2>Manage Offers & Promotions</h2>
          <p>Create and manage travel offers and discounts.</p>
        </div>

        <button
          className="add-button"
          onClick={() => {
            setError('')
            setShowForm(true)
          }}
        >
          + Add Offer
        </button>
      </div>

      {error && (
        <p style={{ color: 'red', margin: '10px 0' }} role="alert">
          {error}
        </p>
      )}

      <div className="manage-toolbar">
        <span className="total-count">
          Total Offers: {offers.length}
        </span>
      </div>

      <div className="manage-table-wrapper">
        <table className="manage-table">
          <thead>
            <tr>
              <th>Offer Title</th>
              <th>Discount</th>
              <th>Valid Until</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5">Loading offers...</td>
              </tr>
            ) : (
              <>
                {offers.map(offer => {
                  const isExpired =
                    offer.validity < today

                  return (
                    <tr key={offer.id}>
                      <td>
                        <strong>{offer.title}</strong>
                      </td>

                      <td>{offer.discount}%</td>

                      <td>{offer.validity}</td>

                      <td>
                        <span className={
                          isExpired
                            ? 'status-inactive'
                            : offer.active
                              ? 'status-active'
                              : 'status-inactive'
                        }>
                          {isExpired
                            ? 'Expired'
                            : offer.active
                              ? 'Active'
                              : 'Inactive'}
                        </span>
                      </td>

                      <td>
                        <div className="table-actions">
                          <button
                            className="edit-button"
                            onClick={() => handleEdit(offer)}
                          >
                            Edit
                          </button>

                          <button
                            className="edit-button"
                            onClick={() => toggleStatus(offer)}
                            disabled={isExpired}
                          >
                            {offer.active ? 'Deactivate' : 'Activate'}
                          </button>

                          <button
                            className="delete-button"
                            onClick={() => handleDelete(offer.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}

                {offers.length === 0 && (
                  <tr>
                    <td colSpan="5">No offers available.</td>
                  </tr>
                )}
              </>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="form-overlay">
          <div className="destination-form-card">
            <h3>
              {editId !== null ? 'Edit Offer' : 'Add New Offer'}
            </h3>

            <form onSubmit={handleSubmit}>
              <input
                type="text"
                name="title"
                placeholder="Offer Title"
                value={formData.title}
                onChange={handleChange}
                required
              />

              <input
                type="number"
                name="discount"
                placeholder="Discount Percentage"
                min="1"
                max="100"
                step="1"
                value={formData.discount}
                onChange={handleChange}
                required
              />

              <label>Valid Until</label>

              <input
                type="date"
                name="validity"
                min={today}
                value={formData.validity}
                onChange={handleChange}
                required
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
                      ? 'Update Offer'
                      : 'Save Offer'}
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

export default ManageOffers
