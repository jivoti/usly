import type { AppActor } from '../../../core/context'
import { ForbiddenError, PlanLimitError, UnauthorizedError } from '../../../core/errors'
import { Permission, Role, hasPermission, type PermissionSlug } from '#shared/utils/permissions'
import { numericFeature, type FeatureKey } from '#shared/utils/features'

export function requireActor(actor: AppActor | null): AppActor {
  if (!actor) {
    throw new UnauthorizedError()
  }

  return actor
}

export function requirePermission(actor: AppActor, permission: PermissionSlug) {
  if (!hasPermission(actor.permissions, permission, actor.roles)) {
    throw new ForbiddenError()
  }
}

export function requireAdmin(actor: AppActor) {
  requirePermission(actor, Permission.AdminAccess)
}

export function assertMaxEvents(actor: AppActor, currentCount: number) {
  const limit = numericFeature(actor.plan.features, 'max_events', 5)

  if (limit >= 0 && currentCount >= limit) {
    throw new PlanLimitError(
      `در طرح فعلی حداکثر ${limit} رویداد می‌توانید بسازید.`,
    )
  }
}

export function canUsePremiumModules(actor: AppActor) {
  return actor.roles.includes(Role.SuperAdmin) || actor.plan.features.premium_modules === 'true'
}

export function assertFeatureFlag(actor: AppActor, key: FeatureKey) {
  if (actor.roles.includes(Role.SuperAdmin)) {
    return
  }

  if (actor.plan.features[key] !== 'true') {
    throw new PlanLimitError()
  }
}
