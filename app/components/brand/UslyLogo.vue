<script setup lang="ts">
const { t } = useI18n()

defineProps<{
  compact?: boolean
}>()

const localePath = useLocalePath()
</script>

<template>
  <NuxtLink :to="localePath('/')" class="inline-flex items-end gap-2 text-ink no-underline">
    <span
      class="font-display text-gold-bright leading-none"
      :class="compact ? 'text-3xl' : 'text-4xl'"
    >
      {{ t('brand.name') }}
    </span>
    <span
      v-if="!compact"
      class="mb-1 hidden text-[11px] tracking-[0.28em] text-ink-muted sm:inline"
    >
      {{ t('brand.mark') }}
    </span>
  </NuxtLink>
</template>
