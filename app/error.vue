<script setup lang="ts">
import type { NuxtError } from '#app'

defineProps<{
  error: NuxtError
}>()

const message = computed(() => {
  return 'این صفحه در دسترس نیست یا دیگر وجود ندارد.'
})
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4">
    <div class="relative w-full max-w-lg paper-panel px-8 py-12 text-center">
      <OrnamentCornerFrame />
      <p class="font-display text-6xl text-gold">{{ error.statusCode }}</p>
      <OrnamentGoldRule class="mx-auto my-6 max-w-40" />
      <p class="text-ink-soft">{{ error.statusMessage || message }}</p>
      <UiAppButton class="mt-8" to="/">بازگشت به خانه</UiAppButton>
    </div>
  </div>
</template>
