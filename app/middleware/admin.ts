import { Permission, hasPermission } from '#shared/utils/permissions'

export default defineNuxtRouteMiddleware(async () => {
  const localePath = useLocalePath()
  const { user, loaded, refresh } = useAuth()

  if (!loaded.value) {
    await refresh()
  }

  if (!user.value) {
    return navigateTo(localePath('/login'))
  }

  if (!hasPermission(user.value.permissions, Permission.AdminAccess, user.value.roles)) {
    return navigateTo(localePath('/panel'))
  }
})
