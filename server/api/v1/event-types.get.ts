import { listEventTypes } from '../../features/catalog/application/list-event-types'
import { handleApi } from '../../utils/http'

export default defineEventHandler((event) =>
  handleApi(event, async () => listEventTypes()),
)
