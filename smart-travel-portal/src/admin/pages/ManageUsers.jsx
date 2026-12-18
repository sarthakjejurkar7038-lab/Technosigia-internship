
import { useEffect, useState } from 'react'
import { useActivity } from '../context/ActivityContext'

function getStoredUsers() {
  try {
    const users = JSON.parse(
      localStorage.getItem('wanderlustUsers') || '[]'
    )

    return Array.isArray(users) ? users : []
  } catch {
    return []
  }
}

function getAdminStatuses() {
  try {
    const users = JSON.parse(
      localStorage.getItem('adminUsers') || '[]'
    )

    return Array.isArray(users) ? users : []
  } catch {
    return []
  }
}

function ManageUsers() {
  const { addActivity } = useActivity()

  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')

  const loadUsers = () => {
    const registeredUsers = getStoredUsers()
    const adminStatuses = getAdminStatuses()

    const updatedUsers = registeredUsers.map((user, index) => {
      const savedStatus = adminStatuses.find(
        item =>
          item.email?.toLowerCase() === user.email?.toLowerCase()
      )

      return {
        id: user.email || index,
        name: user.name || 'N/A',
        email: user.email || 'N/A',
        registered: user.registered || user.createdAt || 'N/A',
        active: savedStatus ? savedStatus.active !== false : true
      }
    })

    setUsers(updatedUsers)
  }

  useEffect(() => {
    loadUsers()

    window.addEventListener('storage', loadUsers)
    window.addEventListener('userLoginChanged', loadUsers)

    return () => {
      window.removeEventListener('storage', loadUsers)
      window.removeEventListener('userLoginChanged', loadUsers)
    }
  }, [])

  const toggleStatus = (email) => {
    const selectedUser = users.find(
      user => user.email === email
    )

    if (!selectedUser) return

    const newStatus = !selectedUser.active

    const updatedUsers = users.map(user =>
      user.email === email
        ? { ...user, active: newStatus }
        : user
    )

    setUsers(updatedUsers)

    const savedStatuses = getAdminStatuses()

    const updatedStatuses = savedStatuses.filter(
      user =>
        user.email?.toLowerCase() !== email.toLowerCase()
    )

    updatedStatuses.push({
      email,
      active: newStatus
    })

    localStorage.setItem(
      'adminUsers',
      JSON.stringify(updatedStatuses)
    )

    addActivity(
      `User ${newStatus ? 'activated' : 'deactivated'}: ${selectedUser.name}`
    )
  }

  const filteredUsers = users.filter(user =>
    `${user.name} ${user.email}`
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  )

  return (
    <div className="manage-page">

      <div className="manage-header">
        <div>
          <h2>Manage Users</h2>
          <p>View and manage registered users.</p>
        </div>
      </div>

      <div className="manage-toolbar">
        <input
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <span className="total-count">
          Total Users: {users.length}
        </span>
      </div>

      <div className="manage-table-wrapper">
        <table className="manage-table">

          <thead>
            <tr>
              <th>User Name</th>
              <th>Email</th>
              <th>Registration Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>
                    <strong>{user.name}</strong>
                  </td>

                  <td>{user.email}</td>

                  <td>{user.registered}</td>

                  <td>
                    <span
                      className={
                        user.active
                          ? 'status-active'
                          : 'status-inactive'
                      }
                    >
                      {user.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className={
                        user.active
                          ? 'delete-button'
                          : 'edit-button'
                      }
                      onClick={() => toggleStatus(user.email)}
                    >
                      {user.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5">
                  {users.length === 0
                    ? 'No registered users available.'
                    : 'No users found.'}
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

    </div>
  )
}

export default ManageUsers
