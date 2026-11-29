import { atom } from '../lib/store'
import type { IconName } from '../ui/Icon'
import type { Scene } from '../ui/Aurora'

// PRD v2 1.3: start na Dziś; Mentor pod centralnym przyciskiem paska.
export const ROUTES = ['today', 'plan', 'mentor', 'habits', 'finance', 'notes', 'reviews', 'settings'] as const
export type Route = (typeof ROUTES)[number]

export const ROUTE_META: Record<Route, { pl: string; en: string; icon: IconName; scene: Scene }> = {
  mentor: { pl: 'Mentor', en: 'Mentor', icon: 'mentor', scene: 'mentor' },
  today: { pl: 'Dziś', en: 'Today', icon: 'today', scene: 'today' },
  habits: { pl: 'Nawyki', en: 'Habits', icon: 'habits', scene: 'habits' },
  finance: { pl: 'Finanse', en: 'Money', icon: 'finance', scene: 'finance' },
  plan: { pl: 'Plan', en: 'Plan', icon: 'plan', scene: 'plan' },
  notes: { pl: 'Notatki i cele', en: 'Notes & goals', icon: 'notes', scene: 'notes' },
  reviews: { pl: 'Podsumowania', en: 'Reviews', icon: 'reviews', scene: 'reviews' },
  settings: { pl: 'Ustawienia', en: 'Settings', icon: 'settings', scene: 'settings' },
}

/** Zakładki po bokach centralnego przycisku Mentora; reszta sekcji jest w panelu „Więcej”. */
export const DOCK_LEFT: Route[] = ['today', 'plan']
export const DOCK_RIGHT: Route[] = ['habits']

function parse(): Route {
  const h = location.hash.replace(/^#\/?/, '').split('?')[0]
  return (ROUTES as readonly string[]).includes(h) ? (h as Route) : 'today'
}

export const route = atom<Route>(parse())
/** Direction of the last navigation in ROUTES order — pages slide accordingly. */
export const navDir = atom<1 | -1>(1)

window.addEventListener('hashchange', () => {
  const next = parse()
  navDir.set(ROUTES.indexOf(next) >= ROUTES.indexOf(route.get()) ? 1 : -1)
  route.set(next)
})

const scrollMemory = new Map<Route, number>()

export function navigate(r: Route) {
  if (r === route.get()) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  scrollMemory.set(route.get(), window.scrollY)
  location.hash = '/' + r
}

export function restoreScroll(r: Route) {
  window.scrollTo(0, scrollMemory.get(r) ?? 0)
}

export const sosOpen = atom(false)
export const sidebarOpen = atom(false)
