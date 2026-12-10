import bcrypt from 'bcryptjs'
import { drizzle } from 'drizzle-orm/postgres-js'
import { eq, notInArray } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import postgres from 'postgres'
import {
  EVENT_TYPE_CATALOG,
  MODULE_CATALOG,
} from '../../../shared/utils/event-catalog'
import { PERMISSION_CATALOG, ROLE_PERMISSIONS, Role } from '../../../shared/utils/permissions'
import { PLAN_CATALOG } from '../../../shared/utils/features'
import {
  credentials,
  eventTypes,
  events,
  guests,
  invitations,
  moduleDefinitions,
  permissions,
  planFeatures,
  plans,
  rolePermissions,
  roles,
  userEntitlements,
  userRoles,
  users,
} from './schema'

async function seed() {
  const url = process.env.DATABASE_URL

  if (!url) {
    throw new Error('DATABASE_URL is missing')
  }

  const client = postgres(url)
  const db = drizzle(client)

  await db.insert(permissions).values(PERMISSION_CATALOG).onConflictDoNothing()
  await db
    .insert(roles)
    .values([
      { slug: Role.SuperAdmin, name: 'مدیر کل', description: 'دسترسی کامل سیستم' },
      { slug: Role.Admin, name: 'مدیر', description: 'مدیریت کاربران و رویدادها' },
      { slug: Role.Support, name: 'پشتیبانی', description: 'مشاهده و رسیدگی' },
      { slug: Role.User, name: 'کاربر', description: 'میزبان رویداد' },
    ])
    .onConflictDoNothing()

  const roleRows = await db.select().from(roles)
  const permissionRows = await db.select().from(permissions)
  const permissionBySlug = new Map(permissionRows.map((row) => [row.slug, row.id]))

  for (const role of roleRows) {
    const slugs = ROLE_PERMISSIONS[role.slug] ?? []
    if (slugs.length === 0) {
      continue
    }

    await db
      .insert(rolePermissions)
      .values(
        slugs
          .map((slug) => ({
            roleId: role.id,
            permissionId: permissionBySlug.get(slug)!,
          }))
          .filter((row) => row.permissionId),
      )
      .onConflictDoNothing()
  }

  await db
    .insert(plans)
    .values(
      PLAN_CATALOG.map((plan, index) => ({
        slug: plan.slug,
        name: plan.name,
        description: plan.description,
        isActive: true,
        sortOrder: index,
      })),
    )
    .onConflictDoNothing()

  const planRows = await db.select().from(plans)

  for (const plan of planRows) {
    const catalog = PLAN_CATALOG.find((item) => item.slug === plan.slug)
    if (!catalog) {
      continue
    }

    await db
      .insert(planFeatures)
      .values(
        Object.entries(catalog.features).map(([featureKey, value]) => ({
          planId: plan.id,
          featureKey,
          value,
        })),
      )
      .onConflictDoNothing()
  }

  for (const item of EVENT_TYPE_CATALOG) {
    await db
      .insert(eventTypes)
      .values({
        slug: item.slug,
        name: item.name,
        description: item.description,
        defaultModules: [...item.defaultModules],
        isActive: true,
      })
      .onConflictDoUpdate({
        target: eventTypes.slug,
        set: {
          name: item.name,
          description: item.description,
          defaultModules: [...item.defaultModules],
          isActive: true,
        },
      })
  }

  await db
    .update(eventTypes)
    .set({ isActive: false })
    .where(notInArray(eventTypes.slug, EVENT_TYPE_CATALOG.map((item) => item.slug)))

  await db
    .insert(moduleDefinitions)
    .values(
      MODULE_CATALOG.map((item) => ({
        slug: item.slug,
        name: item.name,
        description: item.description,
        isPremium: item.isPremium,
      })),
    )
    .onConflictDoNothing()

  const adminEmail = (process.env.SEED_ADMIN_EMAIL ?? 'admin@usly.local').toLowerCase()
w  const adminPassword = process.env.SEED_ADMIN_PASSWORD
  const [existingAdmin] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, adminEmail))
    .limit(1)

  let adminId = existingAdmin?.id

  if (!adminId) {
    if (!adminPassword || adminPassword.length < 8) {
      console.warn('Skipping admin seed: set SEED_ADMIN_PASSWORD in .env (min 8 chars).')
    } else {
      const [admin] = await db
        .insert(users)
        .values({
          email: adminEmail,
          name: 'مدیر Usly',
        })
        .returning()

      adminId = admin.id

      await db.insert(credentials).values({
        userId: admin.id,
        passwordHash: await bcrypt.hash(adminPassword, 12),
      })

      const vipPlan = planRows.find((row) => row.slug === 'vip')
      const freePlan = planRows.find((row) => row.slug === 'free')
      const plan = vipPlan ?? freePlan

      if (plan) {
        await db.insert(userEntitlements).values({
          userId: admin.id,
          planId: plan.id,
          status: 'active',
          source: 'system',
        })
      }

      console.log(`Seeded admin user: ${adminEmail}`)
    }
  }

  const superAdmin = roleRows.find((row) => row.slug === Role.SuperAdmin)
  const userRole = roleRows.find((row) => row.slug === Role.User)

  if (adminId && superAdmin) {
    await db.insert(userRoles).values({
      userId: adminId,
      roleId: superAdmin.id,
    }).onConflictDoNothing()
  }

  if (adminId && userRole) {
    await db.insert(userRoles).values({
      userId: adminId,
      roleId: userRole.id,
    }).onConflictDoNothing()
  }

  // --- Demo host + sample events (local product QA) ---
  const hostEmail = (process.env.SEED_HOST_EMAIL ?? 'host@usly.local').toLowerCase()
  const hostPassword = process.env.SEED_HOST_PASSWORD
  const hostName = process.env.SEED_HOST_NAME ?? 'Host Demo'

  const [existingHost] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, hostEmail))
    .limit(1)

  let hostId = existingHost?.id

  if (!hostId) {
    if (!hostPassword || hostPassword.length < 8) {
      console.warn('Skipping host seed: set SEED_HOST_PASSWORD in .env (min 8 chars).')
    } else {
      const [host] = await db
        .insert(users)
        .values({
          email: hostEmail,
          name: hostName,
        })
        .returning()

      hostId = host.id

      await db.insert(credentials).values({
        userId: host.id,
        passwordHash: await bcrypt.hash(hostPassword, 12),
      })

      const freePlan = planRows.find((row) => row.slug === 'free')
      if (freePlan) {
        await db.insert(userEntitlements).values({
          userId: host.id,
          planId: freePlan.id,
          status: 'free',
          source: 'system',
        })
      }

      console.log(`Seeded host user: ${hostEmail}`)
    }
  }

  if (hostId && userRole) {
    await db.insert(userRoles).values({
      userId: hostId,
      roleId: userRole.id,
    }).onConflictDoNothing()
  }

  const typeRows = await db.select().from(eventTypes)
  const wedding = typeRows.find((row) => row.slug === 'wedding')
  const birthday = typeRows.find((row) => row.slug === 'birthday')
  const gathering = typeRows.find((row) => row.slug === 'gathering')

  if (hostId && wedding && birthday) {
    const [existingEvents] = await db
      .select({ id: events.id })
      .from(events)
      .where(eq(events.ownerId, hostId))
      .limit(1)

    if (!existingEvents) {
      const upcomingAt = new Date()
      upcomingAt.setDate(upcomingAt.getDate() + 21)
      upcomingAt.setHours(19, 0, 0, 0)

      const recentAt = new Date()
      recentAt.setDate(recentAt.getDate() - 14)
      recentAt.setHours(18, 30, 0, 0)

      const [publishedEvent] = await db
        .insert(events)
        .values({
          ownerId: hostId,
          typeId: wedding.id,
          title: 'عروسی سارا و امیر',
          description: 'جشن ازدواج در باغ ایرانی، با شام رسمی.',
          status: 'published',
          scheduledAt: upcomingAt,
          venueName: 'باغ نارنجستان',
          venueAddress: 'تهران، لواسان',
        })
        .returning()

      const [draftEvent] = await db
        .insert(events)
        .values({
          ownerId: hostId,
          typeId: birthday.id,
          title: 'تولد سی‌سالگی نیما',
          description: 'دورهمی دوستانه در خانه.',
          status: 'draft',
          scheduledAt: recentAt,
          venueName: 'خانه نیما',
        })
        .returning()

      if (gathering) {
        await db.insert(events).values({
          ownerId: hostId,
          typeId: gathering.id,
          title: 'شب شعر اسفند',
          description: null,
          status: 'archived',
          scheduledAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
        })
      }

      const [publishedInvite] = await db
        .insert(invitations)
        .values({
          eventId: publishedEvent.id,
          publicToken: nanoid(12),
          status: 'active',
          message: 'حضور شما زینت‌بخش شب ماست.',
        })
        .returning()

      await db.insert(invitations).values({
        eventId: draftEvent.id,
        publicToken: nanoid(12),
        status: 'draft',
      })

      await db.insert(guests).values([
        {
          eventId: publishedEvent.id,
          invitationId: publishedInvite.id,
          name: 'مریم رضایی',
          email: 'maryam@example.com',
          rsvpStatus: 'accepted',
          respondedAt: new Date(),
        },
        {
          eventId: publishedEvent.id,
          invitationId: publishedInvite.id,
          name: 'کاوه احمدی',
          email: 'kaveh@example.com',
          rsvpStatus: 'pending',
        },
        {
          eventId: publishedEvent.id,
          invitationId: publishedInvite.id,
          name: 'لیلا موسوی',
          phone: '+989121234567',
          rsvpStatus: 'declined',
          respondedAt: new Date(),
        },
        {
          eventId: publishedEvent.id,
          invitationId: publishedInvite.id,
          name: 'بهرام کریمی',
          rsvpStatus: 'maybe',
          respondedAt: new Date(),
        },
      ])

      console.log('Seeded demo events and guests for host.')
    } else {
      // Ensure invitation rows exist for older host seeds without guests
      const hostEvents = await db.select({ id: events.id }).from(events).where(eq(events.ownerId, hostId))
      for (const event of hostEvents) {
        const [invite] = await db
          .select({ id: invitations.id })
          .from(invitations)
          .where(eq(invitations.eventId, event.id))
          .limit(1)

        if (!invite) {
          await db.insert(invitations).values({
            eventId: event.id,
            publicToken: nanoid(12),
            status: 'draft',
          })
        }
      }
    }
  }

  await client.end()
  console.log('Seed completed.')
  console.log(`Local host login: ${hostEmail} / (see SEED_HOST_PASSWORD in .env)`)
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
