<script setup lang="ts">
import { LOCALES } from '#shared/config/locales'

const switchLocalePath = useSwitchLocalePath()
const { locale } = useI18n()
</script>

<template>
  <div class="inline-flex items-center gap-1 text-[11px] tracking-[0.18em]" role="group">
    <NuxtLink
      v-for="item in LOCALES"
      :key="item.code"
      :to="switchLocalePath(item.code)"
      class="px-1.5 py-1 transition-colors"
      :class="locale === item.code ? 'text-burgundy' : 'text-ink-muted hover:text-ink'"
      :aria-current="locale === item.code ? 'true' : undefined"
    >
      {{ item.code.toUpperCase() }}
    </NuxtLink>
  </div>
</template>
