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
  hasStartTime: boolean
  updatedAt: string
}

export interface EventWriteResult {
  id: string
  title: string
  status: string
}

export interface PublicInvitation {
  token: string
  title: string
  message: string | null
  event: {
    title: string
    typeSlug: string
    typeName: string
    scheduledAt: string | null
    venueName: string | null
    venueAddress: string | null
  }
}
