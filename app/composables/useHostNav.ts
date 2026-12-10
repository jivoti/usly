export type HostNavItem = {
  to: string
  labelKey: string
  match: 'exact' | 'events'
}

export const HOST_NAV_ITEMS: HostNavItem[] = [
  { to: '/panel', labelKey: 'panel.nav.overview', match: 'exact' },
  { to: '/panel/events', labelKey: 'panel.nav.events', match: 'events' },
  { to: '/panel/templates', labelKey: 'panel.nav.templates', match: 'exact' },
  { to: '/panel/settings', labelKey: 'panel.nav.settings', match: 'exact' },
]

export type EventNavItem = {
  segment: '' | 'invitation' | 'guests' | 'rsvp' | 'settings'
  labelKey: string
}

export const EVENT_NAV_ITEMS: EventNavItem[] = [
  { segment: '', labelKey: 'panel.eventNav.overview' },
  { segment: 'invitation', labelKey: 'panel.eventNav.invitation' },
  { segment: 'guests', labelKey: 'panel.eventNav.guests' },
  { segment: 'rsvp', labelKey: 'panel.eventNav.rsvp' },
  { segment: 'settings', labelKey: 'panel.eventNav.settings' },
]

export function useHostNav() {
  const route = useRoute()
  const localePath = useLocalePath()

  const isEventContext = computed(() => {
    return /^\/(?:en\/)?panel\/events\/[^/]+/.test(route.path)
      && !route.path.includes('/panel/events/create')
  })

  const eventId = computed(() => {
    const id = route.params.id
    return typeof id === 'string' ? id : Array.isArray(id) ? id[0] : null
  })

  function isHostNavActive(item: HostNavItem) {
    const localized = localePath(item.to)

    if (item.match === 'events') {
      const eventsRoot = localePath('/panel/events')
      return route.path === eventsRoot || route.path.startsWith(`${eventsRoot}/`)
    }

    return route.path === localized
  }

  function eventSectionPath(segment: EventNavItem['segment']) {
    if (!eventId.value) {
      return localePath('/panel/events')
    }

    const base = `/panel/events/${eventId.value}`
    return localePath(segment ? `${base}/${segment}` : base)
  }

  function isEventNavActive(segment: EventNavItem['segment']) {
    if (!eventId.value) {
      return false
    }

    const target = eventSectionPath(segment)
    return route.path === target
  }

  return {
    hostItems: HOST_NAV_ITEMS,
    eventItems: EVENT_NAV_ITEMS,
    isEventContext,
    eventId,
    isHostNavActive,
    eventSectionPath,
    isEventNavActive,
  }
}
