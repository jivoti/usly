import type { H3Event } from 'h3'
import { NotFoundError } from '../../../../core/errors'
import { getPublicInvitation } from '../../../../features/invitations/application/get-public-invitation'
import { mapToHttpError, ok } from '../../../../utils/http'

function setPublicInvitationCacheHeaders(event: H3Event) {
  setResponseHeader(event, 'Cache-Control', 'private, no-store, max-age=0, must-revalidate')
  setResponseHeader(event, 'Pragma', 'no-cache')
  setResponseHeader(event, 'Vary', 'Cookie')
}

export default defineEventHandler(async (event) => {
  setPublicInvitationCacheHeaders(event)
  const token = getRouterParam(event, 'token') ?? ''
  try {
    return ok(await getPublicInvitation(token))
  } catch (error) {
    setPublicInvitationCacheHeaders(event)
    if (error instanceof NotFoundError) {
      setResponseStatus(event, 404, error.message)
      return {
        error: true,
        statusCode: 404,
        statusMessage: error.message,
        message: error.message,
        data: { code: error.code, message: error.message },
      }
    }
    throw mapToHttpError(error)
  }
})