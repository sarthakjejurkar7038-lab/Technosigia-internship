
import { useEffect, useMemo, useState } from 'react'
import apiRequest from '../../services/api'
import '../styles/manage-enquiries.css'

function ManageEnquiries() {
  const [enquiries, setEnquiries] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedEnquiry, setSelectedEnquiry] = useState(null)
  const [adminNotes, setAdminNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [savingNotes, setSavingNotes] = useState(false)

  // LOAD ENQUIRIES FROM DJANGO API
  const loadEnquiries = async () => {
    setLoading(true)

    try {
      const data = await apiRequest('/enquiries/admin/', {
        isAdmin: true
      })

      const records = Array.isArray(data) ? data : data.results || []
      setEnquiries(records)

      // Keep selected enquiry updated after refresh.
      if (selectedEnquiry) {
        const updatedSelected = records.find(
          item => item.id === selectedEnquiry.id
        )

        setSelectedEnquiry(updatedSelected || null)

        if (updatedSelected) {
          setAdminNotes(updatedSelected.admin_notes || '')
        }
      }
    } catch (error) {
      console.error('Unable to load enquiries:', error)
      alert(error.message || 'Unable to load enquiries.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadEnquiries()
  }, [])

  // UPDATE ENQUIRY STATUS
  const updateStatus = async (id, status) => {
    try {
      await apiRequest(`/enquiries/admin/${id}/`, {
        method: 'PATCH',
        isAdmin: true,
        body: JSON.stringify({ status })
      })

      setEnquiries(previous =>
        previous.map(item =>
          item.id === id ? { ...item, status } : item
        )
      )

      setSelectedEnquiry(previous =>
        previous?.id === id ? { ...previous, status } : previous
      )
    } catch (error) {
      console.error('Unable to update status:', error)
      alert(error.message || 'Unable to update enquiry status.')
      loadEnquiries()
    }
  }

  // SAVE ADMIN NOTES
  const saveAdminNotes = async () => {
    if (!selectedEnquiry) return

    setSavingNotes(true)

    try {
      await apiRequest(`/enquiries/admin/${selectedEnquiry.id}/`, {
        method: 'PATCH',
        isAdmin: true,
        body: JSON.stringify({
          admin_notes: adminNotes
        })
      })

      setEnquiries(previous =>
        previous.map(item =>
          item.id === selectedEnquiry.id
            ? { ...item, admin_notes: adminNotes }
            : item
        )
      )

      setSelectedEnquiry(previous =>
        previous
          ? { ...previous, admin_notes: adminNotes }
          : previous
      )

      alert('Admin notes saved successfully.')
    } catch (error) {
      console.error('Unable to save admin notes:', error)
      alert(error.message || 'Unable to save admin notes.')
    } finally {
      setSavingNotes(false)
    }
  }

  // DELETE ENQUIRY
  const deleteEnquiry = async (id) => {
    if (!window.confirm('Are you sure you want to delete this enquiry?')) {
      return
    }

    try {
      await apiRequest(`/enquiries/admin/${id}/`, {
        method: 'DELETE',
        isAdmin: true
      })

      setEnquiries(previous =>
        previous.filter(item => item.id !== id)
      )

      if (selectedEnquiry?.id === id) {
        setSelectedEnquiry(null)
      }

      alert('Enquiry deleted successfully.')
    } catch (error) {
      console.error('Unable to delete enquiry:', error)
      alert(error.message || 'Unable to delete enquiry.')
    }
  }

  // SEARCH AND FILTER
  const filteredEnquiries = useMemo(() => {
    return enquiries.filter(item => {
      const searchText = search.trim().toLowerCase()

      const matchesSearch = [
        item.full_name,
        item.email,
        item.phone,
        item.subject,
        item.message
      ].some(value =>
        String(value || '').toLowerCase().includes(searchText)
      )

      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [enquiries, search, statusFilter])

  // STATISTICS
  const total = enquiries.length

  const newCount = enquiries.filter(
    item => item.status === 'New'
  ).length

  const pendingCount = enquiries.filter(
    item => item.status === 'In Progress'
  ).length

  const resolvedCount = enquiries.filter(
    item => item.status === 'Resolved'
  ).length

  const formatDate = (date) => {
    if (!date) return '-'

    const parsedDate = new Date(date)

    if (Number.isNaN(parsedDate.getTime())) return '-'

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const openEnquiry = (item) => {
    setSelectedEnquiry(item)
    setAdminNotes(item.admin_notes || '')
  }

  return (
    <div className="manage-enquiries-page">

      {/* HEADER */}
      <div className="enquiries-header">
        <div>
          <h1>Enquiries Management</h1>
          <p>View, track and manage customer travel enquiries.</p>
        </div>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <button
            type="button"
            className="enquiry-view-btn"
            onClick={loadEnquiries}
            disabled={loading}
          >
            {loading ? 'Loading...' : '↻ Refresh'}
          </button>

          <div className="enquiries-total-label">
            {total} Total Records
          </div>
        </div>
      </div>

      {/* STATISTICS */}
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
            <p>In Progress</p>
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

      {/* ENQUIRIES CONTENT */}
      <div className="enquiries-content">

        <div className="enquiries-section-heading">
          <div>
            <h2>Customer Enquiries</h2>
            <p>Manage all submitted travel requests here.</p>
          </div>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="enquiries-toolbar">

          <div className="enquiry-search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search name, email or subject..."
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
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
            <option value="Closed">Closed</option>
          </select>

        </div>

        {/* TABLE */}
        {filteredEnquiries.length === 0 ? (
          <div className="enquiries-empty">
            <div>📭</div>
            <h3>
              {loading
                ? 'Loading Enquiries...'
                : enquiries.length === 0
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
                  <th>Subject</th>
                  <th>Submitted At</th>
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
                            {(item.full_name || 'C').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{item.full_name || 'Unknown'}</strong>
                            <small>{item.email}</small>
                          </div>
                        </div>
                      </td>

                      <td>{item.subject || '-'}</td>

                      <td>{formatDate(item.created_at)}</td>

                      <td>
                        <select
                          className={`enquiry-status-select ${status.toLowerCase().replace(/\s+/g, '-')}`}
                          value={status}
                          onChange={e =>
                            updateStatus(item.id, e.target.value)
                          }
                        >
                          <option value="New">New</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </td>

                      <td>
                        <div className="enquiry-row-actions">

                          <button
                            type="button"
                            className="enquiry-view-btn"
                            onClick={() => openEnquiry(item)}
                          >
                            View
                          </button>

                          <button
                            type="button"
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

      {/* ENQUIRY DETAILS MODAL */}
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
                type="button"
                className="enquiry-modal-close"
                onClick={() => setSelectedEnquiry(null)}
              >
                ×
              </button>
            </div>

            <div className="enquiry-details-grid">

              <div>
                <label>Customer Name</label>
                <p>{selectedEnquiry.full_name || '-'}</p>
              </div>

              <div>
                <label>Email Address</label>
                <p>{selectedEnquiry.email || '-'}</p>
              </div>

              <div>
                <label>Phone Number</label>
                <p>{selectedEnquiry.phone || '-'}</p>
              </div>

              <div>
                <label>Subject</label>
                <p>{selectedEnquiry.subject || '-'}</p>
              </div>

              <div>
                <label>Submitted At</label>
                <p>{formatDate(selectedEnquiry.created_at)}</p>
              </div>

              <div>
                <label>Current Status</label>
                <p>{selectedEnquiry.status || 'New'}</p>
              </div>

            </div>

            <div className="enquiry-message-box">
              <label>Customer Message</label>
              <p>{selectedEnquiry.message || 'No message provided.'}</p>
            </div>

            <div className="enquiry-message-box">
              <label>Admin Notes</label>
              <textarea
                value={adminNotes}
                onChange={e => setAdminNotes(e.target.value)}
                placeholder="Add internal notes about this enquiry..."
                rows={4}
                style={{
                  width: '100%',
                  marginTop: '10px',
                  padding: '12px',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  resize: 'vertical'
                }}
              />

              <button
                type="button"
                className="enquiry-view-btn"
                onClick={saveAdminNotes}
                disabled={savingNotes}
                style={{ marginTop: '12px' }}
              >
                {savingNotes ? 'Saving...' : 'Save Admin Notes'}
              </button>
            </div>

            <div className="enquiry-modal-footer">
              <button
                type="button"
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
