import { eq } from 'drizzle-orm'
import { getDb } from '../../../infrastructure/database/client'
import { plans, roles, userEntitlements, userRoles } from '../../../infrastructure/database/schema'
import { PlanSlug } from '#shared/utils/features'
import { Role } from '#shared/utils/permissions'

export async function assignDefaultAccess(userId: string) {
  const db = getDb()

  const [userRole] = await db.select().from(roles).where(eq(roles.slug, Role.User)).limit(1)
  const [freePlan] = await db.select().from(plans).where(eq(plans.slug, PlanSlug.Free)).limit(1)

  if (userRole) {
    await db.insert(userRoles).values({
      userId,
      roleId: userRole.id,
    }).onConflictDoNothing()
  }

  if (freePlan) {
    await db.insert(userEntitlements).values({
      userId,
      planId: freePlan.id,
      status: 'free',
      source: 'system',
    }).onConflictDoNothing()
  }
}

export async function assignRole(userId: string, roleSlug: string) {
  const db = getDb()
  const [role] = await db.select().from(roles).where(eq(roles.slug, roleSlug)).limit(1)

  if (!role) {
    return
  }

  await db.insert(userRoles).values({
    userId,
    roleId: role.id,
  }).onConflictDoNothing()
}
