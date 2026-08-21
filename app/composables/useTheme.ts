import {
  DEFAULT_THEME_ID,
  THEME_COOKIE_KEY,
  THEME_STORAGE_KEY,
  isThemeId,
  nextThemeId,
  themeById,
  type ThemeId,
} from '#shared/config/themes'

function persistTheme(id: ThemeId) {
  const root = document.documentElement
  root.setAttribute('data-theme', id)
  root.style.colorScheme = themeById(id).appearance

  document.cookie = `${THEME_COOKIE_KEY}=${id}; path=/; max-age=31536000; samesite=lax`
  window.localStorage.setItem(THEME_STORAGE_KEY, id)
}

export function useTheme() {
  const theme = useCookie<ThemeId>(THEME_COOKIE_KEY, {
    default: () => DEFAULT_THEME_ID,
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365,
  })

  if (!isThemeId(theme.value)) {
    theme.value = DEFAULT_THEME_ID
  }

  const appearance = computed(() => themeById(theme.value).appearance)

  function setTheme(id: ThemeId) {
    theme.value = id

    if (import.meta.client) {
      persistTheme(id)
    }
  }

  function toggleTheme() {
    setTheme(nextThemeId(theme.value))
  }

  return {
    theme,
    appearance,
    setTheme,
    toggleTheme,
  }
}
