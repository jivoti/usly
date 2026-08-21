import type { H3Event } from 'h3'
import { ZodError } from 'zod'
import { DomainError } from '../core/errors'

export function ok<T>(data: T) {
  return { data }
}

export function mapToHttpError(error: unknown) {
  if (error instanceof DomainError) {
    return createError({
      statusCode: error.statusCode,
      statusMessage: error.message,
      data: {
        code: error.code,
        message: error.message,
      },
    })
  }

  if (error instanceof ZodError) {
    return createError({
      statusCode: 422,
      statusMessage: 'اطلاعات وارد شده معتبر نیست.',
      data: {
        code: 'VALIDATION',
        message: error.issues[0]?.message ?? 'اطلاعات وارد شده معتبر نیست.',
      },
    })
  }

  console.error(error)

  return createError({
    statusCode: 500,
    statusMessage: 'خطای غیرمنتظره رخ داد.',
    data: {
      code: 'INTERNAL',
      message: 'خطای غیرمنتظره رخ داد.',
    },
  })
}

export async function handleApi<T>(event: H3Event, work: () => Promise<T>) {
  try {
    return ok(await work())
  } catch (error) {
    throw mapToHttpError(error)
  }
}
