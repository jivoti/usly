import { checkDatabase } from '../../infrastructure/database/client'
import { ok } from '../../utils/http'

export default defineEventHandler(async () => {
  const db = await checkDatabase()

  return ok({
    ok: true,
    service: 'usly',
    database: db,
  })
})
