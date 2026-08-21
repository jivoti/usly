export default defineNuxtRouteMiddleware(async () => {
  const localePath = useLocalePath()
  const { user, loaded, refresh, isAdmin } = useAuth()

  if (!loaded.value) {
    await refresh()
  }

  if (user.value) {
    return navigateTo(localePath(isAdmin.value ? '/admin' : '/panel'))
  }
})
