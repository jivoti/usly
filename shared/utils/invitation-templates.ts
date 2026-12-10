/**
 * Code-defined invitation presentation templates.
 * These are layout/style presets — not Event facts and not a marketplace DB yet.
 */
export const DEFAULT_INVITATION_TEMPLATE_SLUG = 'classic-warm'

export type InvitationTemplateSlug =
  | 'classic-warm'
  | 'garden-soft'
  | 'modern-ink'

export interface InvitationTemplateDefinition {
  slug: InvitationTemplateSlug
  /** i18n key under panel.invitationBuilder.templates.<slug>.name */
  nameKey: string
  /** i18n key under panel.invitationBuilder.templates.<slug>.description */
  descriptionKey: string
  defaultAccent: 'bronze' | 'wine' | 'stone' | 'forest'
  layout: 'classic' | 'garden' | 'modern'
}

export const INVITATION_TEMPLATES: InvitationTemplateDefinition[] = [
  {
    slug: 'classic-warm',
    nameKey: 'panel.invitationBuilder.templates.classicWarm.name',
    descriptionKey: 'panel.invitationBuilder.templates.classicWarm.description',
    defaultAccent: 'bronze',
    layout: 'classic',
  },
  {
    slug: 'garden-soft',
    nameKey: 'panel.invitationBuilder.templates.gardenSoft.name',
    descriptionKey: 'panel.invitationBuilder.templates.gardenSoft.description',
    defaultAccent: 'forest',
    layout: 'garden',
  },
  {
    slug: 'modern-ink',
    nameKey: 'panel.invitationBuilder.templates.modernInk.name',
    descriptionKey: 'panel.invitationBuilder.templates.modernInk.description',
    defaultAccent: 'wine',
    layout: 'modern',
  },
]

export function isInvitationTemplateSlug(value: string): value is InvitationTemplateSlug {
  return INVITATION_TEMPLATES.some((item) => item.slug === value)
}

export function getInvitationTemplate(slug: string): InvitationTemplateDefinition {
  return INVITATION_TEMPLATES.find((item) => item.slug === slug)
    ?? INVITATION_TEMPLATES[0]!
}
