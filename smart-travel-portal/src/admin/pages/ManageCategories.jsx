
import { useEffect, useState } from 'react'
import { useActivity } from '../context/ActivityContext'

const defaultCategories = [
  { id: 1, name: 'Heritage' },
  { id: 2, name: 'Beach' },
  { id: 3, name: 'Nature' }
]

function ManageCategories() {
  const { addActivity } = useActivity()

  const [categories, setCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('adminCategories')
      return saved ? JSON.parse(saved) : defaultCategories
    } catch {
      return defaultCategories
    }
  })

  const [categoryName, setCategoryName] = useState('')
  const [editId, setEditId] = useState(null)

  useEffect(() => {
    localStorage.setItem('adminCategories', JSON.stringify(categories))
  }, [categories])

  const handleSubmit = (e) => {
    e.preventDefault()

    const name = categoryName.trim()
    if (!name) return

    if (editId !== null) {
      setCategories(prev =>
        prev.map(item =>
          item.id === editId ? { ...item, name } : item
        )
      )

      addActivity(`Category updated: ${name}`)
    } else {
      const newCategory = {
        id: Date.now(),
        name
      }

      setCategories(prev => [...prev, newCategory])
      addActivity(`New category added: ${name}`)
    }

    setCategoryName('')
    setEditId(null)
  }

  const handleEdit = (category) => {
    setEditId(category.id)
    setCategoryName(category.name)
  }

  const handleDelete = (id) => {
    const selectedCategory = categories.find(item => item.id === id)

    if (window.confirm('Are you sure you want to delete this category?')) {
      setCategories(prev =>
        prev.filter(item => item.id !== id)
      )

      addActivity(`Category deleted: ${selectedCategory.name}`)

      if (editId === id) {
        setEditId(null)
        setCategoryName('')
      }
    }
  }

  return (
    <div className="manage-page">

      <div className="manage-header">
        <div>
          <h2>Manage Categories</h2>
          <p>Add, edit and manage travel categories.</p>
        </div>
      </div>

      <div className="manage-toolbar">
        <span className="total-count">
          Total Categories: {categories.length}
        </span>
      </div>

      <div className="category-form-card">
        <h3>{editId !== null ? 'Edit Category' : 'Add New Category'}</h3>

        <form onSubmit={handleSubmit} className="category-form">
          <input
            type="text"
            placeholder="Enter category name"
            value={categoryName}
            onChange={e => setCategoryName(e.target.value)}
            required
          />

          <button type="submit" className="add-button">
            {editId !== null ? 'Update Category' : 'Add Category'}
          </button>

          {editId !== null && (
            <button
              type="button"
              className="cancel-button"
              onClick={() => {
                setEditId(null)
                setCategoryName('')
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      <div className="manage-table-wrapper">
        <table className="manage-table">
          <thead>
            <tr>
              <th>Category Name</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {categories.map(category => (
              <tr key={category.id}>
                <td><strong>{category.name}</strong></td>

                <td>
                  <div className="table-actions">
                    <button
                      className="edit-button"
                      onClick={() => handleEdit(category)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-button"
                      onClick={() => handleDelete(category.id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {categories.length === 0 && (
              <tr>
                <td colSpan="2">No categories available.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  )
}

export default ManageCategories
