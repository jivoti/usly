import { eventWriteSchema } from '#shared/schemas/event-write'
import { updateMyEvent } from '../../../features/events/application/event-use-cases'
import { getActor } from '../../../utils/auth-context'
import { handleApi } from '../../../utils/http'

export default defineEventHandler((event) =>
  handleApi(event, async () => {
    const actor = await getActor(event)
    const id = getRouterParam(event, 'id')

    if (!id) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Event id is required',
      })
    }

    const input = eventWriteSchema.parse(await readBody(event))
    return updateMyEvent(actor, id, input)
  }),
)
