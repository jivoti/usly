import { and, eq } from 'drizzle-orm'
import { getDb } from '../../../infrastructure/database/client'
import {
  permissions,
  planFeatures,
  plans,
  rolePermissions,
  roles,
  userEntitlements,
  userRoles,
  users,
} from '../../../infrastructure/database/schema'
import type { AppActor } from '../../../core/context'
import { Role } from '#shared/utils/permissions'
import { PLAN_CATALOG, PlanSlug } from '#shared/utils/features'

export async function findActorByUserId(userId: string): Promise<AppActor | null> {
  const db = getDb()

  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
    })
    .from(users)
    .where(and(eq(users.id, userId), eq(users.status, 'active')))
    .limit(1)

  if (!user) {
    return null
  }

  const assignedRoles = await db
    .select({ slug: roles.slug })
    .from(userRoles)
    .innerJoin(roles, eq(userRoles.roleId, roles.id))
    .where(eq(userRoles.userId, user.id))

  const roleSlugs = assignedRoles.map((row) => row.slug)
  const permissionRows = await db
    .select({ slug: permissions.slug })
    .from(userRoles)
    .innerJoin(rolePermissions, eq(userRoles.roleId, rolePermissions.roleId))
    .innerJoin(permissions, eq(rolePermissions.permissionId, permissions.id))
    .where(eq(userRoles.userId, user.id))

  const permissionSlugs = [...new Set(permissionRows.map((row) => row.slug))]
  const fallback = PLAN_CATALOG.find((plan) => plan.slug === PlanSlug.Free)!
  const features: Record<string, string> = { ...fallback.features }

  const [planRow] = await db
    .select({
      slug: plans.slug,
      name: plans.name,
    })
    .from(userEntitlements)
    .innerJoin(plans, eq(userEntitlements.planId, plans.id))
    .where(eq(userEntitlements.userId, user.id))
    .limit(1)

  if (planRow) {
    const entitlementRows = await db
      .select({
        key: planFeatures.featureKey,
        value: planFeatures.value,
      })
      .from(planFeatures)
      .innerJoin(plans, eq(planFeatures.planId, plans.id))
      .innerJoin(userEntitlements, eq(userEntitlements.planId, plans.id))
      .where(eq(userEntitlements.userId, user.id))

    for (const row of entitlementRows) {
      features[row.key] = row.value
    }
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    roles: roleSlugs.length > 0 ? roleSlugs : [Role.User],
    permissions: permissionSlugs,
    plan: {
      slug: planRow?.slug ?? PlanSlug.Free,
      name: planRow?.name ?? fallback.name,
      features,
    },
  }
}
