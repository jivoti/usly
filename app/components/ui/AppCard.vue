<script setup lang="ts">
import { cn } from '~/utils/ui'

withDefaults(defineProps<{
  padding?: 'none' | 'sm' | 'md' | 'lg'
  elevated?: boolean
}>(), {
  padding: 'md',
  elevated: false,
})

const paddingClass = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-8',
}
</script>

<template>
  <div
    :class="cn(
      'rounded-card border border-border bg-surface text-foreground',
      elevated ? 'shadow-md bg-surface-elevated' : 'shadow-sm',
      paddingClass[padding],
    )"
  >
    <div
      v-if="$slots.header"
      class="mb-4 border-b border-border pb-3"
      :class="padding === 'none' ? 'px-5 pt-5' : undefined"
    >
      <slot name="header" />
    </div>

    <div :class="padding === 'none' && ($slots.header || $slots.footer) ? 'px-5' : undefined">
      <slot />
    </div>

    <div
      v-if="$slots.footer"
      class="mt-4 border-t border-border pt-3"
      :class="padding === 'none' ? 'px-5 pb-5' : undefined"
    >
      <slot name="footer" />
    </div>
  </div>
</template>
