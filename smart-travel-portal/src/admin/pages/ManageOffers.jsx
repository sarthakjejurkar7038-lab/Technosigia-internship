
import { useEffect, useState } from 'react'
import { useActivity } from '../context/ActivityContext'

const defaultOffers = [
  {
    id: 1,
    title: 'New Year Special',
    discount: 20,
    validity: '2027-01-31',
    active: true
  },
  {
    id: 2,
    title: 'Winter Holiday Offer',
    discount: 15,
    validity: '2027-02-28',
    active: true
  },
  {
    id: 3,
    title: 'Summer Travel Deal',
    discount: 10,
    validity: '2026-06-30',
    active: false
  }
]

function ManageOffers() {
  const { addActivity } = useActivity()

  const [offers, setOffers] = useState(() => {
    try {
      const saved = localStorage.getItem('adminOffers')
      return saved ? JSON.parse(saved) : defaultOffers
    } catch {
      return defaultOffers
    }
  })

  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)

  const [formData, setFormData] = useState({
    title: '',
    discount: '',
    validity: ''
  })

  useEffect(() => {
    localStorage.setItem('adminOffers', JSON.stringify(offers))
  }, [offers])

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
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const offerTitle = formData.title.trim()

    if (!offerTitle) return

    if (editId !== null) {
      setOffers(prev =>
        prev.map(offer =>
          offer.id === editId
            ? {
                ...offer,
                title: offerTitle,
                discount: Number(formData.discount),
                validity: formData.validity
              }
            : offer
        )
      )

      addActivity(`Offer updated: ${offerTitle}`)
    } else {
      const newOffer = {
        id: Date.now(),
        title: offerTitle,
        discount: Number(formData.discount),
        validity: formData.validity,
        active: true
      }

      setOffers(prev => [...prev, newOffer])
      addActivity(`New offer added: ${offerTitle}`)
    }

    closeForm()
  }

  const handleEdit = (offer) => {
    setEditId(offer.id)

    setFormData({
      title: offer.title,
      discount: String(offer.discount),
      validity: offer.validity
    })

    setShowForm(true)
  }

  const toggleStatus = (offer) => {
    const newStatus = !offer.active

    setOffers(prev =>
      prev.map(item =>
        item.id === offer.id
          ? { ...item, active: newStatus }
          : item
      )
    )

    addActivity(
      `Offer ${newStatus ? 'activated' : 'deactivated'}: ${offer.title}`
    )
  }

  const handleDelete = (id) => {
    const selectedOffer = offers.find(offer => offer.id === id)

    if (
      window.confirm('Are you sure you want to delete this offer?')
    ) {
      setOffers(prev =>
        prev.filter(offer => offer.id !== id)
      )

      addActivity(`Offer deleted: ${selectedOffer.title}`)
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
          onClick={() => setShowForm(true)}
        >
          + Add Offer
        </button>
      </div>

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
            {offers.map(offer => {
              const isExpired =
                new Date(offer.validity + 'T23:59:59') < new Date()

              return (
                <tr key={offer.id}>
                  <td><strong>{offer.title}</strong></td>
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
                value={formData.discount}
                onChange={handleChange}
                required
              />

              <label>Valid Until</label>

              <input
                type="date"
                name="validity"
                value={formData.validity}
                onChange={handleChange}
                required
              />

              <div className="form-buttons">
                <button type="submit" className="add-button">
                  {editId !== null ? 'Update Offer' : 'Save Offer'}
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

export default ManageOffers
