<script setup lang="ts">
import { cn, type UiSize } from '~/utils/ui'

const props = withDefaults(defineProps<{
  to?: string
  type?: 'button' | 'submit' | 'reset'
  /**
   * Product actions use primary/secondary/outline/ghost/danger.
   * `gold` is marketing-compat only (bronze accent) — not a general SaaS action.
   */
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'gold'
  size?: UiSize
  block?: boolean
  disabled?: boolean
  loading?: boolean
}>(), {
  type: 'button',
  variant: 'primary',
  size: 'md',
  block: false,
  disabled: false,
  loading: false,
})

const localePath = useLocalePath()

const isDisabled = computed(() => props.disabled || props.loading)

const variantClass: Record<NonNullable<typeof props.variant>, string> = {
  primary: 'bg-primary text-on-primary border-primary hover:bg-primary-hover active:bg-primary-hover',
  secondary: 'bg-secondary text-on-secondary border-secondary hover:opacity-90 active:opacity-80',
  outline: 'bg-transparent text-foreground border-border hover:bg-surface-muted active:bg-surface-muted',
  ghost: 'bg-transparent text-foreground border-transparent hover:bg-surface-muted active:bg-surface-muted',
  danger: 'bg-danger text-on-primary border-danger hover:opacity-90 active:opacity-80',
  gold: 'bg-accent text-on-accent-token border-accent hover:bg-accent-hover active:bg-accent-hover',
}

const sizeClass: Record<UiSize, string> = {
  sm: 'min-h-8 gap-1.5 px-3 py-1.5 text-body-sm',
  md: 'min-h-10 gap-2 px-5 py-2.5 text-sm',
  lg: 'min-h-11 gap-2 px-6 py-3 text-base',
}

const rootClass = computed(() => cn(
  'inline-flex items-center justify-center rounded-control border font-medium tracking-wide',
  'transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
  'disabled:cursor-not-allowed disabled:opacity-50',
  variantClass[props.variant],
  sizeClass[props.size],
  props.block && 'w-full',
  props.loading && 'relative',
))

function localized(to?: string) {
  if (!to || to.startsWith('#') || to.startsWith('http')) {
    return to
  }

  return localePath(to)
}
</script>

<template>
  <NuxtLink
    v-if="to && !isDisabled"
    :to="localized(to)"
    :class="rootClass"
  >
    <span
      v-if="$slots.leading"
      class="inline-flex shrink-0"
      aria-hidden="true"
    >
      <slot name="leading" />
    </span>

    <slot />

    <span
      v-if="$slots.trailing"
      class="inline-flex shrink-0"
      aria-hidden="true"
    >
      <slot name="trailing" />
    </span>
  </NuxtLink>

  <button
    v-else
    :type="type"
    :disabled="isDisabled"
    :aria-busy="loading || undefined"
    :class="rootClass"
  >
    <UiAppSpinner
      v-if="loading"
      class="absolute"
      decorative
      :size="size === 'lg' ? 'md' : 'sm'"
    />

    <span
      class="inline-flex items-center justify-center gap-[inherit]"
      :class="loading ? 'invisible' : undefined"
    >
      <span
        v-if="$slots.leading"
        class="inline-flex shrink-0"
        aria-hidden="true"
      >
        <slot name="leading" />
      </span>

      <slot />

      <span
        v-if="$slots.trailing"
        class="inline-flex shrink-0"
        aria-hidden="true"
      >
        <slot name="trailing" />
      </span>
    </span>
  </button>
</template>
