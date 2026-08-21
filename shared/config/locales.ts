export const LOCALES = [
  {
    code: 'fa',
    language: 'fa-IR',
    name: 'فارسی',
    dir: 'rtl',
    file: 'fa.json',
  },
  {
    code: 'en',
    language: 'en-US',
    name: 'English',
    dir: 'ltr',
    file: 'en.json',
  },
] as const

export const DEFAULT_LOCALE = 'fa' as const

export type LocaleCode = (typeof LOCALES)[number]['code']

export function localeByCode(code: string) {
  return LOCALES.find((locale) => locale.code === code) ?? LOCALES[0]
}
