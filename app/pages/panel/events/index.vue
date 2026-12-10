<script setup lang="ts">
import type { EventSummary } from '#shared/types/api'

definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})

const { t } = useI18n()
const { data, pending, error, refresh } = await useFetch<{ data: EventSummary[] }>('/api/v1/events')
const events = computed(() => data.value?.data ?? [])
</script>

<template>
  <div>
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="text-xs tracking-[0.2em] text-accent">{{ t('panel.eventsKicker') }}</p>

        <h1 class="mt-2 font-display text-3xl sm:text-4xl">{{ t('panel.events') }}</h1>

        <p class="mt-2 max-w-xl text-sm text-foreground-muted">
          {{ t('panel.eventsList.lead') }}
        </p>
      </div>

      <UiAppButton to="/panel/events/create">{{ t('panel.newEvent') }}</UiAppButton>
    </div>

    <UiAppSkeletonGroup v-if="pending" class="mt-10 gap-4">
      <UiAppSkeleton height="7rem" />

      <UiAppSkeleton height="7rem" />

      <UiAppSkeleton height="7rem" />
    </UiAppSkeletonGroup>

    <div v-else-if="error" class="mt-10">
      <UiAppAlert tone="danger" role="alert">
        {{ t('panel.loadError') }}
      </UiAppAlert>

      <UiAppButton class="mt-4" variant="outline" @click="refresh()">
        {{ t('panel.retry') }}
      </UiAppButton>
    </div>

    <div v-else-if="events.length === 0" class="mt-10">
      <div class="paper-panel p-2 sm:p-4">
        <UiAppEmptyState
          :title="t('panel.emptyTitle')"
          :description="t('panel.emptyBody')"
        >
          <template #action>
            <UiAppButton to="/panel/events/create">{{ t('panel.emptyCta') }}</UiAppButton>
          </template>
        </UiAppEmptyState>
      </div>
    </div>

    <div v-else class="mt-8 grid gap-4">
      <PanelEventCard
        v-for="item in events"
        :key="item.id"
        :event="item"
      />
    </div>
  </div>
</template>
