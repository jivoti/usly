import { listMyEvents } from '../../../features/events/application/event-use-cases'
import { getActor } from '../../../utils/auth-context'
import { handleApi } from '../../../utils/http'

export default defineEventHandler((event) =>
  handleApi(event, async () => {
    const actor = await getActor(event)
    return listMyEvents(actor)
  }),
)
