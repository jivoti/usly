<script setup lang="ts">
import { cn, type UiSize } from '~/utils/ui'

const props = withDefaults(defineProps<{
  size?: UiSize
  label?: string
  /** When true, spinner is visual-only (parent owns the accessible status). */
  decorative?: boolean
}>(), {
  size: 'md',
  label: 'Loading',
  decorative: false,
})

const sizeClass: Record<UiSize, string> = {
  sm: 'size-3.5 border-[1.5px]',
  md: 'size-4 border-2',
  lg: 'size-5 border-2',
}
</script>

<template>
  <span
    class="inline-flex items-center justify-center"
    :role="decorative ? undefined : 'status'"
    :aria-label="decorative ? undefined : label"
    :aria-hidden="decorative ? true : undefined"
  >
    <span
      class="animate-spin rounded-full border-current border-r-transparent"
      :class="cn(sizeClass[props.size])"
      aria-hidden="true"
    />

    <span
      v-if="!decorative"
      class="sr-only"
    >{{ label }}</span>
  </span>
</template>
