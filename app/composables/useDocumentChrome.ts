import { localeByCode } from '#shared/config/locales'
import { DEFAULT_THEME_ID, isThemeId } from '#shared/config/themes'

export function useDocumentChrome() {
  const { locale } = useI18n()
  const { theme, appearance } = useTheme()
  const currentLocale = computed(() => localeByCode(locale.value))

  useHead({
    htmlAttrs: {
      lang: () => currentLocale.value.language,
      dir: () => currentLocale.value.dir,
      'data-theme': () => (isThemeId(theme.value) ? theme.value : DEFAULT_THEME_ID),
      style: () => `color-scheme:${appearance.value}`,
    },
  })
}
