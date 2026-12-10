<script setup lang="ts">
withDefaults(defineProps<{
  gap?: 'sm' | 'md' | 'lg'
}>(), {
  gap: 'md',
})

const gapClass = {
  sm: 'gap-2',
  md: 'gap-3',
  lg: 'gap-5',
}
</script>

<template>
  <div
    role="status"
    aria-busy="true"
    aria-live="polite"
    :class="['flex flex-col', gapClass[gap]]"
  >
    <span class="sr-only">Loading</span>
    <slot />
  </div>
</template>
