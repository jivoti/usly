<script setup lang="ts">
const props = defineProps<{
  compact?: boolean
}>()
</script>

<template>
  <NuxtLink to="/" class="inline-flex items-end gap-2 text-ink no-underline">
    <span
      class="font-display text-gold-bright leading-none"
      :class="compact ? 'text-3xl' : 'text-4xl'"
    >
      Usly
    </span>
    <span
      v-if="!compact"
      class="mb-1 hidden text-[11px] tracking-[0.28em] text-ink-muted sm:inline"
    >
      دعوت‌نامه
    </span>
  </NuxtLink>
</template>
