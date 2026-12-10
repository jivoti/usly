import { z } from 'zod'
import { isInvitationTemplateSlug } from '../utils/invitation-templates'

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .optional()
    .transform((value) => (value && value.length > 0 ? value : null))

export const invitationWriteSchema = z.object({
  templateSlug: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .refine(isInvitationTemplateSlug, { message: 'قالب دعوت‌نامه معتبر نیست.' }),
  titleOverride: optionalText(160),
  message: optionalText(2000),
  config: z.object({
    intro: optionalText(280),
    accent: z.enum(['bronze', 'wine', 'stone', 'forest']),
    showDate: z.boolean(),
    showVenue: z.boolean(),
  }),
})

export type InvitationWriteInput = z.infer<typeof invitationWriteSchema>
