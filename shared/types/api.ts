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

export interface EventSummary {
  id: string
  title: string
  status: string
  scheduledAt: string | null
  type: {
    slug: string
    name: string
  }
  createdAt: string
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
