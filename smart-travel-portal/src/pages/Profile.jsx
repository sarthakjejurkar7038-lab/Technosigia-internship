
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import apiRequest from '../services/api'
import '../styles/profile.css'

function Profile() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
  })

  const [message, setMessage] = useState({
    text: '',
    type: '',
  })

  useEffect(() => {
    let active = true

    const loadUser = async () => {
      const token = localStorage.getItem('authToken')

      if (!token) {
        if (active) {
          setUser(null)
          setLoading(false)
        }
        return
      }

      try {
        const data = await apiRequest('/accounts/profile/')

        const userName = [
          data.first_name,
          data.last_name,
        ].filter(Boolean).join(' ') || data.username

        const profileUser = {
          id: data.id,
          username: data.username,
          name: userName,
          email: data.email,
          first_name: data.first_name || '',
          last_name: data.last_name || '',
        }

        if (active) {
          setUser(profileUser)

          setFormData({
            first_name: data.first_name || '',
            last_name: data.last_name || '',
          })

          localStorage.setItem(
            'currentUser',
            JSON.stringify({
              name: userName,
              email: data.email,
            })
          )
        }
      } catch (error) {
        console.error('Profile loading error:', error)

        if (active) {
          localStorage.removeItem('authToken')
          localStorage.removeItem('currentUser')
          setUser(null)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadUser()

    return () => {
      active = false
    }
  }, [])

  const handleEdit = () => {
    setFormData({
      first_name: user.first_name,
      last_name: user.last_name,
    })

    setMessage({ text: '', type: '' })
    setEditing(true)
  }

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleUpdate = async (e) => {
    e.preventDefault()

    if (!formData.first_name.trim() || !formData.last_name.trim()) {
      setMessage({
        text: 'Please enter both first name and last name.',
        type: 'error',
      })
      return
    }

    setSaving(true)
    setMessage({ text: '', type: '' })

    try {
      const data = await apiRequest('/accounts/profile/', {
        method: 'PATCH',
        body: JSON.stringify({
          first_name: formData.first_name.trim(),
          last_name: formData.last_name.trim(),
        }),
      })

      const updatedName = [
        data.first_name,
        data.last_name,
      ].filter(Boolean).join(' ') || data.username

      const updatedUser = {
        ...user,
        first_name: data.first_name,
        last_name: data.last_name,
        name: updatedName,
      }

      setUser(updatedUser)

      localStorage.setItem(
        'currentUser',
        JSON.stringify({
          name: updatedName,
          email: data.email,
        })
      )

      window.dispatchEvent(
        new Event('userLoginChanged')
      )

      setEditing(false)

      setMessage({
        text: 'Profile updated successfully!',
        type: 'success',
      })
    } catch (error) {
      setMessage({
        text: error.message || 'Unable to update profile.',
        type: 'error',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setFormData({
      first_name: user.first_name,
      last_name: user.last_name,
    })

    setEditing(false)
    setMessage({ text: '', type: '' })
  }

  const handleLogout = () => {
    const token = localStorage.getItem('authToken')

    localStorage.removeItem('authToken')
    localStorage.removeItem('currentUser')

    window.dispatchEvent(
      new Event('userLoginChanged')
    )

    window.location.assign('/user/login')

    if (token) {
      apiRequest('/accounts/logout/', {
        method: 'POST',
        headers: {
          Authorization: `Token ${token}`,
        },
      }).catch(error => {
        console.error('Logout API error:', error)
      })
    }
  }

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-card">
          <p>Loading profile...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="profile-page">
        <div className="profile-card profile-guest">
          <div className="profile-avatar">👤</div>
          <h1>Login Required</h1>
          <p>Please login to view your profile.</p>

          <Link
            to="/user/login"
            className="profile-primary-btn"
          >
            Login to Your Account
          </Link>
        </div>
      </div>
    )
  }

  const initial =
    user.name?.trim()?.charAt(0)?.toUpperCase() || 'U'

  return (
    <div className="profile-page">
      <div className="profile-card">

        <div className="profile-heading">
          <div className="profile-avatar">{initial}</div>
          <h1>My Profile</h1>
          <p>Manage your Pravasio account.</p>
        </div>

        {message.text && (
          <p className={`profile-message ${message.type}`}>
            {message.text}
          </p>
        )}

        {!editing ? (
          <>
            <div className="profile-details">
              <div className="profile-info-item">
                <span>Full Name</span>
                <strong>{user.name}</strong>
              </div>

              <div className="profile-info-item">
                <span>Email Address</span>
                <strong>{user.email}</strong>
              </div>
            </div>

            <div className="profile-actions">
              <button
                type="button"
                className="profile-edit-btn"
                onClick={handleEdit}
              >
                Edit Profile
              </button>

              <Link
                to="/favorites"
                className="profile-secondary-btn"
              >
                View My Favorites
              </Link>

              <button
                type="button"
                className="profile-logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </>
        ) : (
          <form
            className="profile-edit-form"
            onSubmit={handleUpdate}
          >
            <div className="profile-edit-field">
              <label htmlFor="first_name">First Name</label>
              <input
                id="first_name"
                name="first_name"
                type="text"
                value={formData.first_name}
                onChange={handleChange}
                placeholder="Enter first name"
                required
              />
            </div>

            <div className="profile-edit-field">
              <label htmlFor="last_name">Last Name</label>
              <input
                id="last_name"
                name="last_name"
                type="text"
                value={formData.last_name}
                onChange={handleChange}
                placeholder="Enter last name"
                required
              />
            </div>

            <div className="profile-edit-field">
              <label>Email Address</label>
              <input
                type="email"
                value={user.email}
                disabled
              />
            </div>

            <button
              type="submit"
              className="profile-edit-btn"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>

            <button
              type="button"
              className="profile-cancel-btn"
              onClick={handleCancel}
              disabled={saving}
            >
              Cancel
            </button>
          </form>
        )}

      </div>
    </div>
  )
}

export default Profile
