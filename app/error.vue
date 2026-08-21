<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{
  error: NuxtError
}>()

const { t } = useI18n()
useDocumentChrome()
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4">
    <div class="relative w-full max-w-lg paper-panel px-8 py-12 text-center">
      <OrnamentCornerFrame />
      <p class="font-display text-6xl text-gold">{{ error.statusCode }}</p>
      <OrnamentGoldRule class="mx-auto my-6 max-w-40" />
      <p class="text-ink-soft">{{ error.statusMessage || t('error.unavailable') }}</p>
      <UiAppButton class="mt-8" to="/">{{ t('error.home') }}</UiAppButton>
    </div>
  </div>
</template>
