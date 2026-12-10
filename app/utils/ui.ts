import type { InjectionKey, Ref } from 'vue'

/** Join class names, dropping falsy entries. */
export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ')
}

export type AppRadioGroupContext = {
  model: Ref<string | number | null | undefined>
  name: string
  disabled: Ref<boolean>
}

export const appRadioGroupKey: InjectionKey<AppRadioGroupContext> = Symbol('appRadioGroup')


export type UiTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info'
export type UiSize = 'sm' | 'md' | 'lg'

export const controlSurfaceClass = cn(
  'w-full rounded-control border border-border bg-surface text-foreground',
  'transition-colors placeholder:text-foreground-muted',
  'focus-visible:border-focus-ring focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
  'disabled:cursor-not-allowed disabled:opacity-50',
  'aria-invalid:border-danger',
)

export const controlPaddingBySize: Record<UiSize, string> = {
  sm: 'px-2.5 py-1.5 text-body-sm',
  md: 'px-3 py-2.5 text-sm',
  lg: 'px-3.5 py-3 text-base',
}

export const toneBadgeClass: Record<UiTone, string> = {
  neutral: 'bg-surface-muted text-foreground-secondary border-border',
  success: 'bg-success/15 text-success border-success/25',
  warning: 'bg-warning/15 text-warning border-warning/25',
  danger: 'bg-danger/15 text-danger border-danger/25',
  info: 'bg-info/15 text-info border-info/25',
}

export const toneAlertClass: Record<UiTone, string> = {
  neutral: 'border-border bg-surface-muted text-foreground',
  success: 'border-success/30 bg-success/10 text-foreground',
  warning: 'border-warning/30 bg-warning/10 text-foreground',
  danger: 'border-danger/30 bg-danger/10 text-foreground',
  info: 'border-info/30 bg-info/10 text-foreground',
}

export const toneAlertAccentClass: Record<UiTone, string> = {
  neutral: 'text-foreground-secondary',
  success: 'text-success',
  warning: 'text-warning',
  danger: 'text-danger',
  info: 'text-info',
}
