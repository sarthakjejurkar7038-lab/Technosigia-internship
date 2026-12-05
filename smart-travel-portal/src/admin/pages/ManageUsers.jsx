
import { useEffect, useState } from 'react'
import { useActivity } from '../context/ActivityContext'

const defaultUsers = [
  {
    id: 1,
    name: 'Rahul Sharma',
    email: 'rahul@gmail.com',
    registered: '2026-01-10',
    active: true
  },
  {
    id: 2,
    name: 'Priya Patil',
    email: 'priya@gmail.com',
    registered: '2026-02-15',
    active: true
  },
  {
    id: 3,
    name: 'Amit Verma',
    email: 'amit@gmail.com',
    registered: '2026-03-20',
    active: false
  }
]

function ManageUsers() {
  const { addActivity } = useActivity()

  const [users, setUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('adminUsers')
      return saved ? JSON.parse(saved) : defaultUsers
    } catch {
      return defaultUsers
    }
  })

  const [search, setSearch] = useState('')

  useEffect(() => {
    localStorage.setItem('adminUsers', JSON.stringify(users))
  }, [users])

  const toggleStatus = (id) => {
    const selectedUser = users.find(user => user.id === id)

    if (!selectedUser) return

    const newStatus = !selectedUser.active

    setUsers(prev =>
      prev.map(user =>
        user.id === id
          ? { ...user, active: newStatus }
          : user
      )
    )

    addActivity(
      `User ${newStatus ? 'activated' : 'deactivated'}: ${selectedUser.name}`
    )
  }

  const filteredUsers = users.filter(user =>
    `${user.name} ${user.email}`
      .toLowerCase()
      .includes(search.toLowerCase())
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
            {filteredUsers.map(user => (
              <tr key={user.id}>
                <td><strong>{user.name}</strong></td>
                <td>{user.email}</td>
                <td>{user.registered}</td>

                <td>
                  <span className={
                    user.active ? 'status-active' : 'status-inactive'
                  }>
                    {user.active ? 'Active' : 'Inactive'}
                  </span>
                </td>

                <td>
                  <button
                    className={
                      user.active ? 'delete-button' : 'edit-button'
                    }
                    onClick={() => toggleStatus(user.id)}
                  >
                    {user.active ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}

            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan="5">No users found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  )
}

export default ManageUsers
