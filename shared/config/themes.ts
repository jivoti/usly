export const THEME_COOKIE_KEY = 'usly_theme'
export const THEME_STORAGE_KEY = 'usly.theme'
export const DEFAULT_THEME_ID = 'light' as const

export const THEMES = [
  {
    id: 'light',
    appearance: 'light',
  },
  {
    id: 'dark',
    appearance: 'dark',
  },
] as const

export type ThemeId = (typeof THEMES)[number]['id']
export type ThemeAppearance = (typeof THEMES)[number]['appearance']

const THEME_IDS = new Set<string>(THEMES.map((theme) => theme.id))

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEME_IDS.has(value)
}

export function themeById(id: string | null | undefined) {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0]
}

export function nextThemeId(current: ThemeId): ThemeId {
  const index = THEMES.findIndex((theme) => theme.id === current)
  return THEMES[(index + 1) % THEMES.length]!.id
}
