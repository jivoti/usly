import { Permission, hasPermission } from '#shared/utils/permissions'

export default defineNuxtRouteMiddleware(async () => {
  const { user, loaded, refresh } = useAuth()

  if (!loaded.value) {
    await refresh()
  }

  if (!user.value) {
    return navigateTo('/login')
  }

  if (!hasPermission(user.value.permissions, Permission.AdminAccess, user.value.roles)) {
    return navigateTo('/app')
  }
})
