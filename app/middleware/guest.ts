export default defineNuxtRouteMiddleware(async () => {
  const { user, loaded, refresh, isAdmin } = useAuth()

  if (!loaded.value) {
    await refresh()
  }

  if (user.value) {
    return navigateTo(isAdmin.value ? '/admin' : '/app')
  }
})
