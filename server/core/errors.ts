export class DomainError extends Error {
  readonly code: string
  readonly statusCode: number

  constructor(code: string, message: string, statusCode = 400) {
    super(message)
    this.name = 'DomainError'
    this.code = code
    this.statusCode = statusCode
  }
}

export class UnauthorizedError extends DomainError {
  constructor(message = 'برای ادامه وارد شوید.') {
    super('UNAUTHORIZED', message, 401)
    this.name = 'UnauthorizedError'
  }
}

export class ForbiddenError extends DomainError {
  constructor(message = 'اجازه این کار را ندارید.') {
    super('FORBIDDEN', message, 403)
    this.name = 'ForbiddenError'
  }
}

export class NotFoundError extends DomainError {
  constructor(message = 'موردی پیدا نشد.') {
    super('NOT_FOUND', message, 404)
    this.name = 'NotFoundError'
  }
}

export class ConflictError extends DomainError {
  constructor(message = 'این مورد از قبل وجود دارد.') {
    super('CONFLICT', message, 409)
    this.name = 'ConflictError'
  }
}

export class ValidationError extends DomainError {
  constructor(message = 'اطلاعات وارد شده معتبر نیست.') {
    super('VALIDATION', message, 422)
    this.name = 'ValidationError'
  }
}

export class PlanLimitError extends DomainError {
  constructor(message = 'برای این قابلیت باید طرح خود را ارتقا دهید.') {
    super('PLAN_LIMIT', message, 402)
    this.name = 'PlanLimitError'
  }
}
