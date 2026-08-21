export function useApiError() {
  const { t, te } = useI18n()

  return function toMessage(error: unknown, fallbackKey = 'errors.generic') {
    const candidate = error as {
      data?: { data?: { code?: string; message?: string }; message?: string }
      statusMessage?: string
    }

    const code = candidate?.data?.data?.code
    if (code && te(`errors.${code}`)) {
      return t(`errors.${code}`)
    }

    return candidate?.data?.data?.message
      || candidate?.data?.message
      || candidate?.statusMessage
      || t(fallbackKey)
  }
}
