export interface AuthUser {
  id: string
  email: string
  name: string
  roles: string[]
  permissions: string[]
  plan: {
    slug: string
    name: string
    features: Record<string, string>
  }
}

export interface ApiSuccess<T> {
  data: T
}

export interface EventTypeSummary {
  id: string
  slug: string
  name: string
  description: string
  defaultModules: string[]
}

export interface RsvpSummary {
  total: number
  pending: number
  accepted: number
  declined: number
  maybe: number
}

export interface EventSummary {
  id: string
  title: string
  status: string
  scheduledAt: string | null
  timezone: string
  /** True only when the host explicitly set a start time (not midnight default). */
  hasStartTime: boolean
  type: {
    slug: string
    name: string
  }
  invitationStatus: string | null
  rsvp: RsvpSummary
  createdAt: string
}

export interface EventDetail extends EventSummary {
  description: string | null
  venueName: string | null
  venueAddress: string | null
  endsAt: string | null
  updatedAt: string
}

export interface EventWriteResult {
  id: string
  title: string
  status: string
}

export interface InvitationTemplateSummary {
  slug: string
  layout: string
  defaultAccent: string
}

export interface InvitationConfigDto {
  intro: string | null
  accent: string
  showDate: boolean
  showVenue: boolean
}

export interface InvitationDetail {
  id: string
  eventId: string
  status: string
  templateSlug: string
  titleOverride: string | null
  message: string | null
  config: InvitationConfigDto
  /** Present for host workspace; not a public share action in Phase 5. */
  publicToken: string
  updatedAt: string
  event: {
    title: string
    description: string | null
    typeSlug: string
    typeName: string
    scheduledAt: string | null
    hasStartTime: boolean
    endsAt: string | null
    timezone: string
    venueName: string | null
    venueAddress: string | null
  }
}

export interface InvitationWriteResult {
  id: string
  status: string
  templateSlug: string
  updatedAt: string
}

export interface InvitationLifecycleResult {
  id: string
  status: string
  publicToken: string
  updatedAt: string
}

export interface PublicInvitation {
  token: string
  title: string
  message: string | null
  templateSlug: string
  config: InvitationConfigDto
  event: {
    title: string
    typeSlug: string
    typeName: string
    scheduledAt: string | null
    hasStartTime: boolean
    endsAt: string | null
    timezone: string
    venueName: string | null
    venueAddress: string | null
  }
}
