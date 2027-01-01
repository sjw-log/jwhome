import { useSyncExternalStore } from 'react'

export type Route = 'home' | 'planner' | 'diary'

function readRoute(): Route {
  const name = window.location.hash.replace(/^#\/?/, '')
  return name === 'planner' || name === 'diary' ? name : 'home'
}

function subscribe(listener: () => void) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

export function useRoute(): Route {
  return useSyncExternalStore(subscribe, readRoute)
}
