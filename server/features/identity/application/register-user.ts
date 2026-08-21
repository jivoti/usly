import bcrypt from 'bcryptjs'
import { ConflictError, ValidationError } from '../../../core/errors'
import { assignDefaultAccess } from '../infrastructure/provisioning'
import { createUserWithPassword, findUserByEmail } from '../infrastructure/user.repository'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function registerUser(input: {
  email: string
  name: string
  password: string
}) {
  const email = input.email.trim().toLowerCase()
  const name = input.name.trim()

  if (!EMAIL_PATTERN.test(email)) {
    throw new ValidationError('ایمیل معتبر نیست.')
  }

  if (name.length < 2) {
    throw new ValidationError('نام خیلی کوتاه است.')
  }

  if (input.password.length < 8) {
    throw new ValidationError('رمز عبور باید حداقل ۸ کاراکتر باشد.')
  }

  const existing = await findUserByEmail(email)

  if (existing) {
    throw new ConflictError('این ایمیل قبلاً ثبت شده است.')
  }

  const passwordHash = await bcrypt.hash(input.password, 12)
  const user = await createUserWithPassword({
    email,
    name,
    passwordHash,
  })

  await assignDefaultAccess(user.id)

  return user
}
