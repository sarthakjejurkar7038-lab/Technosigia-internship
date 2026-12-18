
import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react'

const FavoritesContext = createContext()

function getCurrentUserEmail() {
  try {
    const user = JSON.parse(
      localStorage.getItem('currentUser') || 'null'
    )

    return user?.email?.trim()?.toLowerCase() || null
  } catch {
    return null
  }
}

function getFavoritesKey(email) {
  return email
    ? `favoriteDestinations_${email}`
    : 'favoriteDestinations_guest'
}

export function FavoritesProvider({ children }) {
  const [userEmail, setUserEmail] = useState(getCurrentUserEmail)
  const [favorites, setFavorites] = useState([])
  const [loadedKey, setLoadedKey] = useState(null)

  const storageKey = getFavoritesKey(userEmail)

  // Detect login and logout
  useEffect(() => {
    const updateUser = () => {
      setUserEmail(getCurrentUserEmail())
    }

    window.addEventListener('userLoginChanged', updateUser)

    return () => {
      window.removeEventListener('userLoginChanged', updateUser)
    }
  }, [])

  // Load favorites for the current user
  useEffect(() => {
    let savedFavorites = []

    try {
      const existing = localStorage.getItem(storageKey)

      if (existing !== null) {
        savedFavorites = JSON.parse(existing)
      } else if (userEmail) {
        // Migrate old shared favorites to the first logged-in user
        const oldFavorites = localStorage.getItem(
          'favoriteDestinations'
        )

        if (oldFavorites) {
          savedFavorites = JSON.parse(oldFavorites)

          localStorage.setItem(
            storageKey,
            JSON.stringify(savedFavorites)
          )

          localStorage.removeItem('favoriteDestinations')
        }
      } else {
        // Preserve old favorites for guest users
        const oldFavorites = localStorage.getItem(
          'favoriteDestinations'
        )

        if (oldFavorites) {
          savedFavorites = JSON.parse(oldFavorites)
        }
      }

      if (!Array.isArray(savedFavorites)) {
        savedFavorites = []
      }
    } catch {
      savedFavorites = []
    }

    setFavorites(savedFavorites)
    setLoadedKey(storageKey)
  }, [storageKey, userEmail])

  // Save favorites only after loading the correct user's data
  useEffect(() => {
    if (loadedKey !== storageKey) return

    localStorage.setItem(
      storageKey,
      JSON.stringify(favorites)
    )
  }, [favorites, storageKey, loadedKey])

  const toggleFavorite = (id) => {
    setFavorites((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    )
  }

  const isFavorite = (id) => favorites.includes(id)

  return (
    <FavoritesContext.Provider
      value={{
        favorites,
        toggleFavorite,
        isFavorite
      }}
    >
      {children}
    </FavoritesContext.Provider>
  )
}

export function useFavorites() {
  return useContext(FavoritesContext)
}
