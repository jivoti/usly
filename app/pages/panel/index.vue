<script setup lang="ts">
import type { EventSummary } from '#shared/types/api'

definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})

const { t } = useI18n()
const { user } = useAuth()
const catalog = useCatalogLabel()
const { data } = await useFetch<{ data: EventSummary[] }>('/api/v1/events')
const events = computed(() => data.value?.data ?? [])

const planLimit = computed(() => {
  const max = user.value?.plan.features.max_events
  if (max === '-1') {
    return t('panel.unlimited')
  }

  return t('panel.maxEvents', { count: max ?? '5' })
})
</script>

<template>
  <div>
    <p class="text-xs tracking-[0.3em] text-gold">{{ t('panel.dashboardKicker') }}</p>
    <h1 class="mt-2 font-display text-4xl">{{ t('panel.hello', { name: user?.name ?? '' }) }}</h1>
    <p class="mt-3 max-w-xl text-sm leading-8 text-ink-muted">
      {{ t('panel.dashboardBody') }}
    </p>

    <div class="mt-8 flex flex-wrap gap-3">
      <UiAppButton to="/panel/events/create">{{ t('panel.newEvent') }}</UiAppButton>
      <UiAppButton to="/panel/events" variant="outline">{{ t('panel.allEvents') }}</UiAppButton>
    </div>

    <div class="mt-10 grid gap-4 md:grid-cols-3">
      <article class="paper-panel px-5 py-6">
        <p class="text-xs text-ink-muted">{{ t('panel.eventCount') }}</p>
        <p class="mt-2 font-display text-4xl">{{ events.length }}</p>
      </article>
      <article class="paper-panel px-5 py-6">
        <p class="text-xs text-ink-muted">{{ t('panel.currentPlan') }}</p>
        <p class="mt-2 font-display text-3xl">
          {{ user ? catalog.plan(user.plan.slug, user.plan.name) : '' }}
        </p>
      </article>
      <article class="paper-panel px-5 py-6">
        <p class="text-xs text-ink-muted">{{ t('panel.planLimit') }}</p>
        <p class="mt-2 text-sm leading-7 text-ink-soft">{{ planLimit }}</p>
      </article>
    </div>
  </div>
</template>
