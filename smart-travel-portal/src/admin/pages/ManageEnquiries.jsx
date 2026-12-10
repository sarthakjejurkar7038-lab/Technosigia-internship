
import { useEffect, useMemo, useState } from 'react'
import '../styles/manage-enquiries.css'

function ManageEnquiries() {
  const [enquiries, setEnquiries] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedEnquiry, setSelectedEnquiry] = useState(null)

  useEffect(() => {
    const saved = JSON.parse(
      localStorage.getItem('wanderlustInquiries') || '[]'
    )
    setEnquiries(saved)
  }, [])

  const updateStatus = (id, status) => {
    const updated = enquiries.map(item =>
      item.id === id ? { ...item, status } : item
    )

    localStorage.setItem(
      'wanderlustInquiries',
      JSON.stringify(updated)
    )
    setEnquiries(updated)

    if (selectedEnquiry?.id === id) {
      setSelectedEnquiry({ ...selectedEnquiry, status })
    }
  }

  const deleteEnquiry = (id) => {
    if (!window.confirm('Are you sure you want to delete this enquiry?')) {
      return
    }

    const updated = enquiries.filter(item => item.id !== id)

    localStorage.setItem(
      'wanderlustInquiries',
      JSON.stringify(updated)
    )
    setEnquiries(updated)
    setSelectedEnquiry(null)
  }

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter(item => {
      const searchText = search.toLowerCase()

      const matchesSearch = [
        item.name,
        item.email,
        item.destination
      ].some(value =>
        String(value || '').toLowerCase().includes(searchText)
      )

      const matchesStatus =
        statusFilter === 'All' ||
        (item.status || 'New') === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [enquiries, search, statusFilter])

  const total = enquiries.length
  const newCount = enquiries.filter(
    item => (item.status || 'New') === 'New'
  ).length
  const pendingCount = enquiries.filter(
    item => item.status === 'Pending'
  ).length
  const resolvedCount = enquiries.filter(
    item => item.status === 'Resolved'
  ).length

  return (
    <div className="manage-enquiries-page">

      <div className="enquiries-header">
        <div>
          <h1>Enquiries Management</h1>
          <p>View, track and manage customer travel enquiries.</p>
        </div>
        <div className="enquiries-total-label">
          {total} Total Records
        </div>
      </div>

      <div className="enquiries-stats">

        <div className="enquiry-stat-card">
          <div className="stat-icon total-icon">📋</div>
          <div>
            <p>Total Enquiries</p>
            <h2>{total}</h2>
          </div>
        </div>

        <div className="enquiry-stat-card">
          <div className="stat-icon new-icon">✉️</div>
          <div>
            <p>New Enquiries</p>
            <h2>{newCount}</h2>
          </div>
        </div>

        <div className="enquiry-stat-card">
          <div className="stat-icon pending-icon">⏳</div>
          <div>
            <p>Pending</p>
            <h2>{pendingCount}</h2>
          </div>
        </div>

        <div className="enquiry-stat-card">
          <div className="stat-icon resolved-icon">✓</div>
          <div>
            <p>Resolved</p>
            <h2>{resolvedCount}</h2>
          </div>
        </div>

      </div>

      <div className="enquiries-content">

        <div className="enquiries-section-heading">
          <div>
            <h2>Customer Enquiries</h2>
            <p>Manage all submitted travel requests here.</p>
          </div>
        </div>

        <div className="enquiries-toolbar">

          <div className="enquiry-search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search name, email or destination..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            className="enquiry-filter"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="New">New</option>
            <option value="Pending">Pending</option>
            <option value="Resolved">Resolved</option>
          </select>

        </div>

        {filteredEnquiries.length === 0 ? (
          <div className="enquiries-empty">
            <div>📭</div>
            <h3>
              {enquiries.length === 0
                ? 'No Enquiries Yet'
                : 'No Matching Enquiries'}
            </h3>
            <p>
              {enquiries.length === 0
                ? 'Customer travel enquiries will appear here.'
                : 'Try changing your search or status filter.'}
            </p>
          </div>
        ) : (

          <div className="enquiries-table-wrapper">
            <table className="enquiries-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Destination</th>
                  <th>Travel Date</th>
                  <th>Travelers</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEnquiries.map(item => {
                  const status = item.status || 'New'

                  return (
                    <tr key={item.id}>

                      <td>
                        <div className="enquiry-customer">
                          <div className="customer-avatar">
                            {(item.name || 'C').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{item.name || 'Unknown'}</strong>
                            <small>{item.email}</small>
                          </div>
                        </div>
                      </td>

                      <td>{item.destination || '-'}</td>

                      <td>{item.travelDate || '-'}</td>

                      <td>{item.travelers || '-'}</td>

                      <td>
                        <select
                          className={`enquiry-status-select ${status.toLowerCase()}`}
                          value={status}
                          onChange={e =>
                            updateStatus(item.id, e.target.value)
                          }
                        >
                          <option value="New">New</option>
                          <option value="Pending">Pending</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>

                      <td>
                        <div className="enquiry-row-actions">
                          <button
                            className="enquiry-view-btn"
                            onClick={() => setSelectedEnquiry(item)}
                          >
                            View
                          </button>

                          <button
                            className="enquiry-delete-action"
                            onClick={() => deleteEnquiry(item.id)}
                            title="Delete enquiry"
                          >
                            Delete
                          </button>
                        </div>
                      </td>

                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="enquiries-footer">
          Showing {filteredEnquiries.length} of {total} enquiries
        </div>

      </div>

      {selectedEnquiry && (
        <div
          className="enquiry-modal-overlay"
          onClick={() => setSelectedEnquiry(null)}
        >
          <div
            className="enquiry-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="enquiry-modal-header">
              <div>
                <h2>Enquiry Details</h2>
                <p>Complete customer travel request</p>
              </div>

              <button
                className="enquiry-modal-close"
                onClick={() => setSelectedEnquiry(null)}
              >
                ×
              </button>
            </div>

            <div className="enquiry-details-grid">
              <div>
                <label>Customer Name</label>
                <p>{selectedEnquiry.name || '-'}</p>
              </div>

              <div>
                <label>Email Address</label>
                <p>{selectedEnquiry.email || '-'}</p>
              </div>

              <div>
                <label>Destination</label>
                <p>{selectedEnquiry.destination || '-'}</p>
              </div>

              <div>
                <label>Travel Date</label>
                <p>{selectedEnquiry.travelDate || '-'}</p>
              </div>

              <div>
                <label>Number of Travelers</label>
                <p>{selectedEnquiry.travelers || '-'}</p>
              </div>

              <div>
                <label>Submitted At</label>
                <p>{selectedEnquiry.submittedAt || '-'}</p>
              </div>
            </div>

            <div className="enquiry-message-box">
              <label>Customer Message</label>
              <p>{selectedEnquiry.message || 'No message provided.'}</p>
            </div>

            <div className="enquiry-modal-footer">
              <button
                className="enquiry-modal-done"
                onClick={() => setSelectedEnquiry(null)}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}

export default ManageEnquiries
