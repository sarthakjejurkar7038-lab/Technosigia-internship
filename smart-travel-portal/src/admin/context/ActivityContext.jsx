
import { createContext, useContext, useState } from 'react'

const ActivityContext = createContext()

export function ActivityProvider({ children }) {
  const [activities, setActivities] = useState(() => {
    try {
      const saved = localStorage.getItem('adminActivities')

      if (saved) {
        const parsed = JSON.parse(saved)
        return Array.isArray(parsed) ? parsed : []
      }

      return [
        {
          id: 1,
          message: 'Admin dashboard opened',
          date: new Date().toLocaleString()
        }
      ]
    } catch {
      return []
    }
  })

  const addActivity = (message) => {
    setActivities((prev) => {
      const updated = [
        {
          id: Date.now(),
          message,
          date: new Date().toLocaleString()
        },
        ...prev
      ].slice(0, 10)

      localStorage.setItem(
        'adminActivities',
        JSON.stringify(updated)
      )

      return updated
    })
  }

  return (
    <ActivityContext.Provider value={{ activities, addActivity }}>
      {children}
    </ActivityContext.Provider>
  )
}

export function useActivity() {
  return useContext(ActivityContext)
}
