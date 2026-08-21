import { getActor } from '../../../utils/auth-context'
import { handleApi } from '../../../utils/http'

export default defineEventHandler((event) =>
  handleApi(event, async () => {
    return getActor(event)
  }),
)
