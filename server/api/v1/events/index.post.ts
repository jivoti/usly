import { z } from 'zod'
import { createEvent } from '../../../features/events/application/event-use-cases'
import { getActor } from '../../../utils/auth-context'
import { handleApi } from '../../../utils/http'

const schema = z.object({
  typeId: z.string().min(1),
  title: z.string().trim().min(2).max(160),
  scheduledAt: z.string().nullable().optional(),
})

export default defineEventHandler((event) =>
  handleApi(event, async () => {
    const actor = await getActor(event)
    const input = schema.parse(await readBody(event))
    return createEvent(actor, input)
  }),
)
