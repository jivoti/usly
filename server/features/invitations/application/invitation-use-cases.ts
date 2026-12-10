import type { AppActor } from '../../../core/context'
import { ValidationError } from '../../../core/errors'
import { Permission } from '#shared/utils/permissions'
import { requireActor, requirePermission } from '../../access/application/policies'
import type { InvitationWriteInput } from '#shared/schemas/invitation-write'
import {
  getInvitationTemplate,
  INVITATION_TEMPLATES,
  isInvitationTemplateSlug,
} from '#shared/utils/invitation-templates'
import { normalizeInvitationConfig } from '#shared/utils/invitation-config'
import {
  findOwnedInvitationDetail,
  updateOwnedInvitationDraft,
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
