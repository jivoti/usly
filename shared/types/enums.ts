export const USER_STATUSES = ['active', 'suspended', 'deleted'] as const
export const EVENT_STATUSES = ['draft', 'published', 'archived'] as const
export const INVITATION_STATUSES = ['draft', 'active', 'closed'] as const
export const RSVP_STATUSES = ['pending', 'accepted', 'declined', 'maybe'] as const
export const ENTITLEMENT_STATUSES = ['free', 'active', 'canceled', 'past_due'] as const

export type UserStatus = (typeof USER_STATUSES)[number]
export type EventStatus = (typeof EVENT_STATUSES)[number]
export type InvitationStatus = (typeof INVITATION_STATUSES)[number]
export type RsvpStatus = (typeof RSVP_STATUSES)[number]
export type EntitlementStatus = (typeof ENTITLEMENT_STATUSES)[number]
