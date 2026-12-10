<script setup lang="ts">
import { cn, type UiSize } from '~/utils/ui'

const props = withDefaults(defineProps<{
  src?: string | null
  alt?: string
  name?: string
  size?: UiSize
}>(), {
  alt: '',
  size: 'md',
})

const failed = ref(false)

watch(() => props.src, () => {
  failed.value = false
})

const sizeClass: Record<UiSize, string> = {
  sm: 'size-8 text-caption',
  md: 'size-10 text-body-sm',
  lg: 'size-14 text-base',
}

const initials = computed(() => {
  const value = (props.name || props.alt || '').trim()
  if (!value) return '?'
  const parts = value.split(/\s+/).filter(Boolean)
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase()
  return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase()
})

const showImage = computed(() => Boolean(props.src) && !failed.value)
</script>

<template>
  <span
    class="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-muted text-foreground-secondary"
    :class="cn(sizeClass[size])"
    role="img"
    :aria-label="alt || name || 'Avatar'"
  >
    <img
      v-if="showImage"
      :src="src!"
      :alt="alt"
      class="size-full object-cover"
      @error="failed = true"
    >
    <span v-else class="font-medium select-none" aria-hidden="true">
      <slot>{{ initials }}</slot>
    </span>
  </span>
</template>
