<script setup lang="ts">
import { cn, toneBadgeClass, type UiSize, type UiTone } from '~/utils/ui'

withDefaults(defineProps<{
  tone?: UiTone
  size?: Exclude<UiSize, 'lg'>
}>(), {
  tone: 'neutral',
  size: 'sm',
})
</script>

<template>
  <span
    :class="cn(
      'inline-flex items-center rounded-control border font-medium',
      toneBadgeClass[tone],
      size === 'sm' ? 'px-1.5 py-0.5 text-caption' : 'px-2 py-0.5 text-body-sm',
    )"
  >
    <slot />
  </span>
</template>
