<script setup lang="ts">
import type { EventSummary } from '#shared/types/api'

definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})

const { user } = useAuth()
const { data } = await useFetch<{ data: EventSummary[] }>('/api/v1/events')
const events = computed(() => data.value?.data ?? [])
</script>

<template>
  <div>
    <p class="text-xs tracking-[0.3em] text-gold">DASHBOARD</p>
    <h1 class="mt-2 font-display text-4xl">سلام، {{ user?.name }}</h1>
    <p class="mt-3 max-w-xl text-sm leading-8 text-ink-muted">
      رویدادهایتان اینجاست. هر کدام دعوت‌نامه‌ای عمومی خواهد داشت که می‌توانید با مهمان‌ها به اشتراک بگذارید.
    </p>

    <div class="mt-8 flex flex-wrap gap-3">
      <UiAppButton to="/app/events/create">رویداد تازه</UiAppButton>
      <UiAppButton to="/app/events" variant="outline">همه‌ی رویدادها</UiAppButton>
    </div>

    <div class="mt-10 grid gap-4 md:grid-cols-3">
      <article class="paper-panel px-5 py-6">
        <p class="text-xs text-ink-muted">تعداد رویداد</p>
        <p class="mt-2 font-display text-4xl">{{ events.length }}</p>
      </article>
      <article class="paper-panel px-5 py-6">
        <p class="text-xs text-ink-muted">طرح فعلی</p>
        <p class="mt-2 font-display text-3xl">{{ user?.plan.name }}</p>
      </article>
      <article class="paper-panel px-5 py-6">
        <p class="text-xs text-ink-muted">سقف رایگان</p>
        <p class="mt-2 text-sm leading-7 text-ink-soft">
          حداکثر {{ user?.plan.features.max_events === '-1' ? 'نامحدود' : user?.plan.features.max_events }} رویداد
        </p>
      </article>
    </div>
  </div>
</template>
