<script setup lang="ts">
definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})

const route = useRoute()
</script>

<template>
  <div>
    <p class="text-xs tracking-[0.3em] text-gold">EVENT</p>
    <h1 class="mt-2 font-display text-4xl">کارگاه رویداد</h1>
    <p class="mt-3 max-w-xl text-sm leading-8 text-ink-muted">
      شناسه: {{ route.params.id }}
      <br>
      ماژول‌های اختصاصی، طراحی دعوت‌نامه و فهرست مهمان‌ها در قدم بعدی روی همین صفحه سوار می‌شوند.
    </p>
    <UiAppButton class="mt-8" to="/app/events" variant="outline">بازگشت به فهرست</UiAppButton>
  </div>
</template>
