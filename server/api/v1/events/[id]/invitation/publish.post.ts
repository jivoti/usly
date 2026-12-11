import { publishMyEventInvitation } from '../../../../../features/invitations/application/invitation-use-cases'
import { getActor } from '../../../../../utils/auth-context'
import { handleApi } from '../../../../../utils/http'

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

    return publishMyEventInvitation(actor, id)
  }),
)
