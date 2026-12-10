import { listInvitationTemplates } from '../../features/invitations/application/invitation-use-cases'
import { handleApi } from '../../utils/http'

export default defineEventHandler((event) =>
  handleApi(event, async () => listInvitationTemplates()),
)
