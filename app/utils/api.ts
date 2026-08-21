import type { ApiSuccess } from '#shared/types/api'

export async function api<T>(url: string, options?: Parameters<typeof $fetch>[1]) {
  const response = await $fetch<ApiSuccess<T>>(url, options)
  return response.data
}

export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong.') {
  const candidate = error as {
    data?: { data?: { message?: string }; message?: string }
    statusMessage?: string
  }

  return candidate?.data?.data?.message
    || candidate?.data?.message
    || candidate?.statusMessage
    || fallback
}
