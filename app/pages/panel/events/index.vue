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

    <UiAppSkeletonGroup v-if="pending" class="mt-10">
      <UiAppSkeleton height="4.5rem" />
      <UiAppSkeleton height="4.5rem" />
      <UiAppSkeleton height="4.5rem" />
    </UiAppSkeletonGroup>

    <UiAppCard v-else-if="events.length === 0" class="mt-10" padding="none">
      <UiAppEmptyState
        :title="t('panel.emptyTitle')"
        :description="t('panel.emptyBody')"
      >
        <template #action>
          <UiAppButton to="/panel/events/create">{{ t('panel.emptyCta') }}</UiAppButton>
        </template>
      </UiAppEmptyState>
    </UiAppCard>

    <div v-else class="mt-8 grid gap-4">
      <NuxtLink
        v-for="item in events"
        :key="item.id"
        :to="localePath(`/panel/events/${item.id}`)"
        class="block"
      >
        <UiAppCard class="flex items-center justify-between transition hover:border-accent/40">
          <div>
            <h2 class="font-display text-2xl">{{ item.title }}</h2>
            <p class="mt-1 text-sm text-foreground-muted">
              {{ catalog.eventType(item.type.slug, item.type.name) }}
              ·
              <UiAppBadge class="ms-1 align-middle">
                {{ catalog.status(item.status, item.status) }}
              </UiAppBadge>
            </p>
          </div>
          <span class="text-xs text-accent">{{ t('panel.continue') }}</span>
        </UiAppCard>
      </NuxtLink>
    </div>
  </div>
</template>
