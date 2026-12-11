import type { AppActor } from '../../../core/context'
import { NotFoundError, ValidationError } from '../../../core/errors'
import { Permission } from '#shared/utils/permissions'
import { requireActor, requirePermission } from '../../access/application/policies'
import type { InvitationWriteInput } from '#shared/schemas/invitation-write'
import type { InvitationLifecycleResult } from '#shared/types/api'
import {
  getInvitationTemplate,
  INVITATION_TEMPLATES,
  isInvitationTemplateSlug,
} from '#shared/utils/invitation-templates'
import { normalizeInvitationConfig } from '#shared/utils/invitation-config'
import {
  findOwnedInvitationDetail,
  findOwnedInvitationLifecycle,
  updateOwnedInvitationDraft,
  updateOwnedInvitationStatus,
  type InvitationStatus,
} from '../infrastructure/invitation.repository'

export function listInvitationTemplates() {
  return INVITATION_TEMPLATES.map((item) => ({
    slug: item.slug,
    layout: item.layout,
    defaultAccent: item.defaultAccent,
  }))
}

export async function getMyEventInvitation(actor: AppActor | null, eventId: string) {
  const user = requireActor(actor)
  requirePermission(user, Permission.InvitationsWrite)
  requirePermission(user, Permission.EventsRead)
  return findOwnedInvitationDetail(eventId, user.id)
}

export async function updateMyEventInvitation(
  actor: AppActor | null,
  eventId: string,
  input: InvitationWriteInput,
) {
  const user = requireActor(actor)
  requirePermission(user, Permission.InvitationsWrite)

  if (!isInvitationTemplateSlug(input.templateSlug)) {
    throw new ValidationError('قالب دعوت‌نامه معتبر نیست.')
  }

  const template = getInvitationTemplate(input.templateSlug)
  const config = normalizeInvitationConfig({
    ...input.config,
    accent: input.config.accent || template.defaultAccent,
  })

  return updateOwnedInvitationDraft({
    eventId,
    ownerId: user.id,
    templateSlug: input.templateSlug,
    titleOverride: input.titleOverride ?? null,
    message: input.message ?? null,
    config,
  })
}

function requireOwnedLifecycle(eventId: string, ownerId: string) {
  return findOwnedInvitationLifecycle(eventId, ownerId).then((row) => {
    if (!row) {
      throw new NotFoundError('دعوت‌نامه پیدا نشد.')
    }

    return row
  })
}

function toLifecycleResult(row: {
  id: string
  status: InvitationStatus | string
  publicToken: string
  updatedAt: Date | string
}): InvitationLifecycleResult {
  return {
    id: row.id,
    status: row.status,
    publicToken: row.publicToken,
    updatedAt: typeof row.updatedAt === 'string'
      ? row.updatedAt
      : row.updatedAt.toISOString(),
  }
}

/** Draft → Active (idempotent if already Active). Does not change Event status. */
export async function publishMyEventInvitation(
  actor: AppActor | null,
  eventId: string,
): Promise<InvitationLifecycleResult> {
  const user = requireActor(actor)
  requirePermission(user, Permission.InvitationsWrite)

  const owned = await requireOwnedLifecycle(eventId, user.id)

  if (owned.status === 'active') {
    return toLifecycleResult(owned)
  }

  if (owned.status === 'closed') {
    throw new ValidationError('برای فعال‌سازی دوباره از «بازگشایی» استفاده کنید.')
  }

  if (owned.status !== 'draft') {
    throw new ValidationError('فقط دعوت‌نامه پیش‌نویس قابل انتشار است.')
  }

  return updateOwnedInvitationStatus({
    invitationId: owned.id,
    nextStatus: 'active',
  })
}

/** Active → Closed. Draft cannot be closed. */
export async function closeMyEventInvitation(
  actor: AppActor | null,
  eventId: string,
): Promise<InvitationLifecycleResult> {
  const user = requireActor(actor)
  requirePermission(user, Permission.InvitationsWrite)

  const owned = await requireOwnedLifecycle(eventId, user.id)

  if (owned.status === 'closed') {
    return toLifecycleResult(owned)
  }

  if (owned.status !== 'active') {
    throw new ValidationError('فقط دعوت‌نامه فعال قابل بستن است.')
  }

  return updateOwnedInvitationStatus({
    invitationId: owned.id,
    nextStatus: 'closed',
  })
}

/** Closed → Active. Preserves public_token. */
export async function reopenMyEventInvitation(
  actor: AppActor | null,
  eventId: string,
): Promise<InvitationLifecycleResult> {
  const user = requireActor(actor)
  requirePermission(user, Permission.InvitationsWrite)

  const owned = await requireOwnedLifecycle(eventId, user.id)

  if (owned.status === 'active') {
    return toLifecycleResult(owned)
  }

  if (owned.status !== 'closed') {
    throw new ValidationError('فقط دعوت‌نامه بسته‌شده قابل بازگشایی است.')
  }

  return updateOwnedInvitationStatus({
    invitationId: owned.id,
    nextStatus: 'active',
  })
}
