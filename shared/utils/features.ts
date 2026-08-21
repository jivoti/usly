export const Feature = {
  MaxEvents: 'max_events',
  CustomTheme: 'custom_theme',
  PremiumModules: 'premium_modules',
} as const

export type FeatureKey = (typeof Feature)[keyof typeof Feature]

export const PlanSlug = {
  Free: 'free',
  Vip: 'vip',
} as const

export const PLAN_CATALOG = [
  {
    slug: PlanSlug.Free,
    name: 'رایگان',
    description: 'شروع بدون هزینه، مناسب رویدادهای شخصی.',
    features: {
      [Feature.MaxEvents]: '5',
      [Feature.CustomTheme]: 'false',
      [Feature.PremiumModules]: 'false',
    },
  },
  {
    slug: PlanSlug.Vip,
    name: 'ویژه',
    description: 'رویدادهای نامحدود و ماژول‌های اختصاصی.',
    features: {
      [Feature.MaxEvents]: '-1',
      [Feature.CustomTheme]: 'true',
      [Feature.PremiumModules]: 'true',
    },
  },
] as const

export function featureEnabled(features: Record<string, string>, key: FeatureKey) {
  return features[key] === 'true'
}

export function numericFeature(features: Record<string, string>, key: FeatureKey, fallback = 0) {
  const raw = Number(features[key] ?? fallback)
  return Number.isFinite(raw) ? raw : fallback
}
