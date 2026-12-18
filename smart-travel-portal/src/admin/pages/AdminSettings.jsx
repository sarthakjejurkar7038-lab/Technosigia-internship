
import { useEffect, useState } from 'react'
import '../admin.css'

const defaultSettings = {
  siteName: 'Pravasio',
  adminName: 'Admin',
  email: 'admin@gmail.com',
  notifications: true,
  maintenance: false
}

function AdminSettings() {
  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('adminSettings')

      return saved
        ? { ...defaultSettings, ...JSON.parse(saved) }
        : defaultSettings
    } catch {
      return defaultSettings
    }
  })

  const [savedMessage, setSavedMessage] = useState('')

  useEffect(() => {
    if (!savedMessage) return

    const timer = setTimeout(() => {
      setSavedMessage('')
    }, 2500)

    return () => clearTimeout(timer)
  }, [savedMessage])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target

    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSave = (e) => {
    e.preventDefault()

    localStorage.setItem(
      'adminSettings',
      JSON.stringify(settings)
    )

    window.dispatchEvent(new Event('adminSettingsUpdated'))

    setSavedMessage('Settings saved successfully!')
  }

  return (
    <div className="manage-page settings-page">

      <div className="manage-header">
        <div>
          <h2>Admin Settings</h2>
          <p>
            Manage your Pravasio website information
            and admin preferences.
          </p>
        </div>
      </div>

      <form className="settings-form" onSubmit={handleSave}>

        <div className="settings-section">

          <div className="settings-section-heading">
            <h3>General Settings</h3>
            <p>
              Update your website and administrator information.
            </p>
          </div>

          <div className="settings-fields">

            <div className="settings-field">
              <label htmlFor="siteName">Website Name</label>

              <input
                id="siteName"
                name="siteName"
                value={settings.siteName}
                onChange={handleChange}
                placeholder="Enter website name"
                required
              />
            </div>

            <div className="settings-field">
              <label htmlFor="adminName">Admin Name</label>

              <input
                id="adminName"
                name="adminName"
                value={settings.adminName}
                onChange={handleChange}
                placeholder="Enter admin name"
                required
              />
            </div>

            <div className="settings-field full-width">
              <label htmlFor="email">Admin Email</label>

              <input
                id="email"
                type="email"
                name="email"
                value={settings.email}
                onChange={handleChange}
                placeholder="Enter admin email"
                required
              />
            </div>

          </div>
        </div>

        <div className="settings-section">

          <div className="settings-section-heading">
            <h3>Preferences</h3>
            <p>
              Manage your admin notification and website preferences.
            </p>
          </div>

          <div className="settings-options">

            <label className="settings-option">
              <span>
                <strong>Enable Notifications</strong>
                <small>
                  Receive admin panel notifications.
                </small>
              </span>

              <input
                type="checkbox"
                name="notifications"
                checked={settings.notifications}
                onChange={handleChange}
              />
            </label>

            <label className="settings-option">
              <span>
                <strong>Maintenance Mode</strong>
                <small>
                  Temporarily disable public website access
                  while keeping the Admin Panel available.
                </small>
              </span>

              <input
                type="checkbox"
                name="maintenance"
                checked={settings.maintenance}
                onChange={handleChange}
              />
            </label>

          </div>
        </div>

        <div className="settings-footer">

          <button type="submit" className="add-button">
            Save Settings
          </button>

          {savedMessage && (
            <span className="settings-success">
              {savedMessage}
            </span>
          )}

        </div>

      </form>
    </div>
  )
}

export default AdminSettings
