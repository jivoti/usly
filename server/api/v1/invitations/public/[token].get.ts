import { getPublicInvitation } from '../../../../features/invitations/application/get-public-invitation'
import { handleApi } from '../../../../utils/http'

export default defineEventHandler((event) =>
  handleApi(event, async () => {
    const token = getRouterParam(event, 'token') ?? ''
    return getPublicInvitation(token)
  }),
)
