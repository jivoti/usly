<script setup lang="ts">
import type { EventDetail } from '#shared/types/api'
import { eventStatusTone, formatEventDate } from '~/utils/format-event'

definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})

const { t, locale } = useI18n()
const route = useRoute()
const localePath = useLocalePath()
const catalog = useCatalogLabel()

const eventId = computed(() => String(route.params.id))

const { data, pending, error, refresh } = await useFetch<{ data: EventDetail }>(
  () => `/api/v1/events/${eventId.value}`,
  { watch: [eventId] },
)

const event = computed(() => data.value?.data ?? null)

const dateLabel = computed(() => {
  if (!event.value) {
    return ''
  }

  const start = formatEventDate(event.value.scheduledAt, locale.value, event.value.timezone)
    ?? t('panel.eventsList.noDate')

  if (!event.value.endsAt) {
    return start
  }

  const end = formatEventDate(event.value.endsAt, locale.value, event.value.timezone)
  return end ? `${start} – ${end}` : start
})

provide('hostEvent', event)
provide('hostEventPending', pending)
provide('hostEventError', error)
provide('refreshHostEvent', refresh)
</script>

<template>
  <div>
    <UiAppSkeletonGroup v-if="pending && !event" class="gap-3">
      <UiAppSkeleton height="2.5rem" />

      <UiAppSkeleton height="1.25rem" width="60%" />
    </UiAppSkeletonGroup>

    <div v-else-if="error && !event" class="space-y-4">
      <UiAppAlert tone="danger" role="alert">
        {{ t('panel.eventDetail.loadError') }}
      </UiAppAlert>

      <div class="flex flex-wrap gap-3">
        <UiAppButton variant="outline" @click="refresh()">
          {{ t('panel.retry') }}
        </UiAppButton>

        <UiAppButton to="/panel/events" variant="ghost">
          {{ t('panel.backToList') }}
        </UiAppButton>
      </div>
    </div>

    <template v-else-if="event">
      <header class="mb-6">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0">
            <p class="text-xs tracking-[0.2em] text-accent">
              {{ catalog.eventType(event.type.slug, event.type.name) }}
            </p>

            <h1 class="mt-2 font-display text-3xl text-foreground sm:text-4xl">
              {{ event.title }}
            </h1>

            <p class="mt-2 text-sm text-foreground-muted">
              {{ dateLabel }}
              <span class="mx-2 text-border-strong" aria-hidden="true">·</span>
              {{ t('panel.eventDetail.managing') }}
            </p>
          </div>

          <UiAppBadge :tone="eventStatusTone(event.status)">
            {{ catalog.status(event.status, event.status) }}
          </UiAppBadge>
        </div>

        <p class="mt-3">
          <NuxtLink
            :to="localePath('/panel/events')"
            class="text-sm text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            ← {{ t('panel.backToList') }}
          </NuxtLink>
        </p>
      </header>

      <NuxtPage />
    </template>
  </div>
</template>
