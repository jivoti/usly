import { z } from 'zod'

export const invitationLifecycleActionSchema = z.enum(['publish', 'close', 'reopen'])

export type InvitationLifecycleAction = z.infer<typeof invitationLifecycleActionSchema>

export const invitationLifecycleBodySchema = z.object({
  action: invitationLifecycleActionSchema,
})

export type InvitationLifecycleBody = z.infer<typeof invitationLifecycleBodySchema>
