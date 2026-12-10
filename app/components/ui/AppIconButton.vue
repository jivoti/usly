<script setup lang="ts">
import { cn, type UiSize } from '~/utils/ui'

const props = withDefaults(defineProps<{
  type?: 'button' | 'submit' | 'reset'
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: UiSize
  disabled?: boolean
  loading?: boolean
  /** Required accessible name. */
  label: string
}>(), {
  type: 'button',
  variant: 'ghost',
  size: 'md',
  disabled: false,
  loading: false,
})

const isDisabled = computed(() => props.disabled || props.loading)

const variantClass: Record<NonNullable<typeof props.variant>, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-hover',
  secondary: 'bg-secondary text-on-secondary hover:opacity-90 active:opacity-80',
  outline: 'bg-transparent text-foreground border border-border hover:bg-surface-muted active:bg-surface-muted',
  ghost: 'bg-transparent text-foreground-muted hover:bg-surface-muted hover:text-foreground active:bg-surface-muted',
  danger: 'bg-danger/10 text-danger hover:bg-danger/20 active:bg-danger/25',
}

/** md ≈ 40px, lg ≈ 44px touch-friendly target */
const sizeClass: Record<UiSize, string> = {
  sm: 'size-8',
  md: 'size-10',
  lg: 'size-11',
}
</script>

<template>
  <button
    :type="type"
    :disabled="isDisabled"
    :aria-label="label"
    :title="label"
    :aria-busy="loading || undefined"
    :class="cn(
      'inline-flex items-center justify-center rounded-control transition-colors',
      'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
      'disabled:cursor-not-allowed disabled:opacity-50',
      variantClass[variant],
      sizeClass[size],
    )"
  >
    <UiAppSpinner
      v-if="loading"
      size="sm"
      decorative
    />

    <span
      v-else
      class="inline-flex size-4 items-center justify-center"
      aria-hidden="true"
    >
      <slot />
    </span>
  </button>
</template>
