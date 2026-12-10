<script setup lang="ts">
import { cn } from '~/utils/ui'

withDefaults(defineProps<{
  width?: string
  height?: string
  rounded?: 'control' | 'card' | 'full'
}>(), {
  width: '100%',
  height: '1rem',
  rounded: 'control',
})

const roundedClass = {
  control: 'rounded-control',
  card: 'rounded-card',
  full: 'rounded-full',
}
</script>

<template>
  <div
    aria-hidden="true"
    :class="cn('animate-pulse bg-surface-muted', roundedClass[rounded])"
    :style="{ width, height }"
  />
</template>
