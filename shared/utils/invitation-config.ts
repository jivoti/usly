import {
  DEFAULT_INVITATION_CONFIG,
  INVITATION_ACCENTS,
  type InvitationAccent,
  type InvitationConfig,
} from '../types/invitation-config'

function asAccent(value: unknown): InvitationAccent {
  if (typeof value === 'string' && (INVITATION_ACCENTS as string[]).includes(value)) {
    return value as InvitationAccent
  }

  return DEFAULT_INVITATION_CONFIG.accent
}

export function normalizeInvitationConfig(raw: unknown): InvitationConfig {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw)
    ? raw as Record<string, unknown>
    : {}

  const intro = typeof source.intro === 'string' && source.intro.trim().length > 0
    ? source.intro.trim().slice(0, 280)
    : null

  return {
    intro,
    accent: asAccent(source.accent),
    showDate: source.showDate === false ? false : true,
    showVenue: source.showVenue === false ? false : true,
  }
}

/** Keep host content when switching templates; apply new accent default only if unset-compatible. */
export function mergeConfigForTemplateSwitch(
  previous: InvitationConfig,
  nextDefaultAccent: InvitationAccent,
  keepAccent: boolean,
): InvitationConfig {
  const normalized = normalizeInvitationConfig(previous)

  return {
    ...normalized,
    accent: keepAccent ? normalized.accent : nextDefaultAccent,
  }
}
