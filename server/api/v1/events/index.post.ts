import { eventWriteSchema } from '#shared/schemas/event-write'
import { createEvent } from '../../../features/events/application/event-use-cases'
import { getActor } from '../../../utils/auth-context'
import { handleApi } from '../../../utils/http'

export default defineEventHandler((event) =>
  handleApi(event, async () => {
    const actor = await getActor(event)
    const input = eventWriteSchema.parse(await readBody(event))
    return createEvent(actor, input)
  }),
)
