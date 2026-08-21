import { relations } from 'drizzle-orm'
import { boolean, integer, jsonb, pgTable, primaryKey, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'
import { eventStatusEnum } from './enums'
import { users } from './identity'

export const eventTypes = pgTable('event_types', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: varchar('slug', { length: 64 }).notNull().unique(),
  name: varchar('name', { length: 80 }).notNull(),
  description: varchar('description', { length: 255 }).notNull(),
  defaultModules: jsonb('default_modules').$type<string[]>().notNull().default([]),
  isActive: boolean('is_active').notNull().default(true),
})

export const moduleDefinitions = pgTable('module_definitions', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: varchar('slug', { length: 64 }).notNull().unique(),
  name: varchar('name', { length: 80 }).notNull(),
  description: varchar('description', { length: 255 }).notNull(),
  isPremium: boolean('is_premium').notNull().default(false),
})

export const events = pgTable('events', {
  id: uuid('id').primaryKey().defaultRandom(),
  ownerId: uuid('owner_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  typeId: uuid('type_id').notNull().references(() => eventTypes.id),
  title: varchar('title', { length: 160 }).notNull(),
  description: varchar('description', { length: 2000 }),
  status: eventStatusEnum('status').notNull().default('draft'),
  scheduledAt: timestamp('scheduled_at', { withTimezone: true }),
  timezone: varchar('timezone', { length: 64 }).notNull().default('Asia/Tehran'),
  venueName: varchar('venue_name', { length: 160 }),
  venueAddress: varchar('venue_address', { length: 300 }),
  coverImageUrl: varchar('cover_image_url', { length: 500 }),
  theme: jsonb('theme').$type<Record<string, unknown>>().notNull().default({}),
  settings: jsonb('settings').$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const eventModules = pgTable(
  'event_modules',
  {
    eventId: uuid('event_id').notNull().references(() => events.id, { onDelete: 'cascade' }),
    moduleId: uuid('module_id').notNull().references(() => moduleDefinitions.id, { onDelete: 'cascade' }),
    isEnabled: boolean('is_enabled').notNull().default(true),
    config: jsonb('config').$type<Record<string, unknown>>().notNull().default({}),
    sortOrder: integer('sort_order').notNull().default(0),
  },
  (table) => [primaryKey({ columns: [table.eventId, table.moduleId] })],
)

export const eventTypesRelations = relations(eventTypes, ({ many }) => ({
  events: many(events),
}))

export const eventsRelations = relations(events, ({ one, many }) => ({
  owner: one(users, {
    fields: [events.ownerId],
    references: [users.id],
  }),
  type: one(eventTypes, {
    fields: [events.typeId],
    references: [eventTypes.id],
  }),
  modules: many(eventModules),
}))

export const eventModulesRelations = relations(eventModules, ({ one }) => ({
  event: one(events, {
    fields: [eventModules.eventId],
    references: [events.id],
  }),
  module: one(moduleDefinitions, {
    fields: [eventModules.moduleId],
    references: [moduleDefinitions.id],
  }),
}))
