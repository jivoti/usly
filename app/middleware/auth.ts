export default defineNuxtRouteMiddleware(async () => {
  const localePath = useLocalePath()
  const { user, loaded, refresh } = useAuth()

  if (!loaded.value) {
    await refresh()
  }

  if (!user.value) {
    return navigateTo(localePath('/login'))
  }
})
