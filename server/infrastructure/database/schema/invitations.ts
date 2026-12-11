import { relations } from 'drizzle-orm'
import { integer, jsonb, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'
import { invitationStatusEnum, rsvpStatusEnum } from './enums'
import { events } from './events'
import type { InvitationConfig } from '#shared/types/invitation-config'
import { DEFAULT_INVITATION_TEMPLATE_SLUG } from '#shared/utils/invitation-templates'

export const invitations = pgTable('invitations', {
  id: uuid('id').primaryKey().defaultRandom(),
  /** One Invitation per Event — enforced in DB (`invitations_event_id_unique`). */
  eventId: uuid('event_id').notNull().references(() => events.id, { onDelete: 'cascade' }).unique(),
  publicToken: varchar('public_token', { length: 32 }).notNull().unique(),
  /** Draft by default — publication remains an independent later workflow. */
  status: invitationStatusEnum('status').notNull().default('draft'),
  titleOverride: varchar('title_override', { length: 160 }),
  message: varchar('message', { length: 2000 }),
  templateSlug: varchar('template_slug', { length: 64 })
    .notNull()
    .default(DEFAULT_INVITATION_TEMPLATE_SLUG),
  config: jsonb('config').$type<InvitationConfig>().notNull().default({}),
  expiresAt: timestamp('expires_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const guests = pgTable('guests', {
  id: uuid('id').primaryKey().defaultRandom(),
  eventId: uuid('event_id').notNull().references(() => events.id, { onDelete: 'cascade' }),
  invitationId: uuid('invitation_id').references(() => invitations.id, { onDelete: 'set null' }),
  name: varchar('name', { length: 120 }).notNull(),
  email: varchar('email', { length: 255 }),
  phone: varchar('phone', { length: 32 }),
  plusOnesAllowed: integer('plus_ones_allowed').notNull().default(0),
  rsvpStatus: rsvpStatusEnum('rsvp_status').notNull().default('pending'),
  rsvpNote: varchar('rsvp_note', { length: 500 }),
  respondedAt: timestamp('responded_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const invitationsRelations = relations(invitations, ({ one, many }) => ({
  event: one(events, {
    fields: [invitations.eventId],
    references: [events.id],
  }),
  guests: many(guests),
}))

export const guestsRelations = relations(guests, ({ one }) => ({
  event: one(events, {
    fields: [guests.eventId],
    references: [events.id],
  }),
  invitation: one(invitations, {
    fields: [guests.invitationId],
    references: [invitations.id],
  }),
}))
