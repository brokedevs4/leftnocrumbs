const STORAGE_KEY = 'lnc_favourites'
const DEFAULT_FAVOURITE_IDS = ['d1', 'd4']

export function getFavouriteIds() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(stored) ? stored : DEFAULT_FAVOURITE_IDS
  } catch {
    return []
  }
}

export function setFavouriteIds(ids) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...new Set(ids)]))
  window.dispatchEvent(new Event('lnc:favourites-updated'))
}
