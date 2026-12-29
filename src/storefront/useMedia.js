import { useCallback, useSyncExternalStore } from 'react'

export function useMedia(query) {
  const subscribe = useCallback(cb => {
    const m = window.matchMedia(query)
    m.addEventListener('change', cb)
    return () => m.removeEventListener('change', cb)
  }, [query])
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches)
}
