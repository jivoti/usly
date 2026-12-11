import { getPublicInvitation } from '../../../../features/invitations/application/get-public-invitation'
import { handleApi } from '../../../../utils/http'

export default defineEventHandler((event) =>
  handleApi(event, async () => {
    setResponseHeader(event, 'Cache-Control', 'private, no-store, max-age=0, must-revalidate')
    setResponseHeader(event, 'Pragma', 'no-cache')
    setResponseHeader(event, 'Vary', 'Cookie')

    const token = getRouterParam(event, 'token') ?? ''
    return getPublicInvitation(token)
  }),
)
