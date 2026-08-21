import type { AuthUser, ApiSuccess } from '#shared/types/api'
import { canAccessHostPanel, isAdminRole } from '#shared/utils/permissions'

export function useAuth() {
  const user = useState<AuthUser | null>('auth.user', () => null)
  const loaded = useState('auth.loaded', () => false)

  async function refresh() {
    try {
      const response = await $fetch<ApiSuccess<AuthUser | null>>('/api/v1/auth/me')
      user.value = response.data
    } catch {
      user.value = null
    } finally {
      loaded.value = true
    }
  }

  async function login(email: string, password: string) {
    const response = await $fetch<ApiSuccess<AuthUser>>('/api/v1/auth/login', {
      method: 'POST',
      body: { email, password },
    })
    user.value = response.data
    loaded.value = true
    return response.data
  }

  async function register(input: { email: string; name: string; password: string }) {
    await $fetch('/api/v1/auth/register', {
      method: 'POST',
      body: input,
    })
    return login(input.email, input.password)
  }

  async function logout() {
    await $fetch('/api/v1/auth/logout', { method: 'POST' })
    user.value = null
  }

  return {
    user,
    loaded,
    refresh,
    login,
    register,
    logout,
    isAdmin: computed(() => (user.value ? isAdminRole(user.value.roles) : false)),
    isHost: computed(() => (
      user.value
        ? canAccessHostPanel(user.value.permissions, user.value.roles)
        : false
    )),
  }
}
