export function useCatalogLabel() {
  const { t, te } = useI18n()

  function label(path: string, fallback: string) {
    return te(path) ? t(path) : fallback
  }

  return {
    eventType: (slug: string, fallback: string) => label(`catalog.eventTypes.${slug}`, fallback),
    plan: (slug: string, fallback: string) => label(`catalog.plans.${slug}`, fallback),
    status: (slug: string, fallback: string) => label(`catalog.status.${slug}`, fallback),
    invitationStatus: (slug: string, fallback: string) =>
      label(`catalog.invitationStatus.${slug}`, fallback),
    rsvpStatus: (slug: string, fallback: string) =>
      label(`catalog.rsvpStatus.${slug}`, fallback),
  }
}
