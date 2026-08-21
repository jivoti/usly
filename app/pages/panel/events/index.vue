<script setup lang="ts">
import type { EventSummary } from '#shared/types/api'

definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})

const { t } = useI18n()
const localePath = useLocalePath()
const catalog = useCatalogLabel()
const { data, pending } = await useFetch<{ data: EventSummary[] }>('/api/v1/events')
const events = computed(() => data.value?.data ?? [])
</script>

<template>
  <div>
    <div class="flex items-end justify-between gap-4">
      <div>
        <p class="text-xs tracking-[0.3em] text-gold">{{ t('panel.eventsKicker') }}</p>
        <h1 class="mt-2 font-display text-4xl">{{ t('panel.events') }}</h1>
      </div>
      <UiAppButton to="/panel/events/create">{{ t('panel.newEvent') }}</UiAppButton>
    </div>

    <div v-if="pending" class="mt-10 text-sm text-ink-muted">{{ t('panel.loading') }}</div>

    <div v-else-if="events.length === 0" class="mt-10 paper-panel px-6 py-12 text-center">
      <p class="font-display text-2xl">{{ t('panel.emptyTitle') }}</p>
      <p class="mt-2 text-sm text-ink-muted">{{ t('panel.emptyBody') }}</p>
      <UiAppButton class="mt-6" to="/panel/events/create">{{ t('panel.emptyCta') }}</UiAppButton>
    </div>

    <div v-else class="mt-8 grid gap-4">
      <NuxtLink
        v-for="item in events"
        :key="item.id"
        :to="localePath(`/panel/events/${item.id}`)"
        class="paper-panel flex items-center justify-between px-5 py-5 transition hover:border-gold/40"
      >
        <div>
          <h2 class="font-display text-2xl">{{ item.title }}</h2>
          <p class="mt-1 text-sm text-ink-muted">
            {{ catalog.eventType(item.type.slug, item.type.name) }}
            ·
            {{ catalog.status(item.status, item.status) }}
          </p>
        </div>
        <span class="text-xs text-gold">{{ t('panel.continue') }}</span>
      </NuxtLink>
    </div>
  </div>
</template>
