import { z } from 'zod'
import { registerUser } from '../../../features/identity/application/register-user'
import { handleApi } from '../../../utils/http'

const schema = z.object({
  email: z.string().trim().min(3).max(255),
  name: z.string().trim().min(2).max(80),
  password: z.string().min(8).max(128),
})

export default defineEventHandler((event) =>
  handleApi(event, async () => {
    const input = schema.parse(await readBody(event))
    const user = await registerUser(input)

    return {
      id: user.id,
      email: user.email,
      name: user.name,
    }
  }),
)
