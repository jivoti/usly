import bcrypt from 'bcryptjs'
import { drizzle } from 'drizzle-orm/postgres-js'
import { eq, notInArray } from 'drizzle-orm'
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
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'UslyAdmin!2026'
  const [existingAdmin] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, adminEmail))
    .limit(1)

  let adminId = existingAdmin?.id

  if (!adminId) {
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

  await client.end()
  console.log('Seed completed.')
}

seed().catch((error) => {
  console.error(error)
  process.exit(1)
})
