import { pgEnum } from 'drizzle-orm/pg-core'

export const userStatusEnum = pgEnum('user_status', ['active', 'suspended', 'deleted'])
export const eventStatusEnum = pgEnum('event_status', ['draft', 'published', 'archived'])
export const invitationStatusEnum = pgEnum('invitation_status', ['draft', 'active', 'closed'])
export const rsvpStatusEnum = pgEnum('rsvp_status', ['pending', 'accepted', 'declined', 'maybe'])
export const entitlementStatusEnum = pgEnum('entitlement_status', ['free', 'active', 'canceled', 'past_due'])
