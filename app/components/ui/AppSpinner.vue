<script setup lang="ts">
import { cn, type UiSize } from '~/utils/ui'

const props = withDefaults(defineProps<{
  size?: UiSize
  label?: string
}>(), {
  size: 'md',
  label: 'Loading',
})

const sizeClass: Record<UiSize, string> = {
  sm: 'size-3.5 border-[1.5px]',
  md: 'size-4 border-2',
  lg: 'size-5 border-2',
}
</script>

<template>
  <span
    role="status"
    class="inline-flex items-center justify-center"
    :aria-label="label"
  >
    <span
      class="animate-spin rounded-full border-current border-r-transparent"
      :class="cn(sizeClass[props.size])"
      aria-hidden="true"
    />
    <span class="sr-only">{{ label }}</span>
  </span>
</template>
