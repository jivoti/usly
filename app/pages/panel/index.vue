<script setup lang="ts">
import type { EventSummary } from '#shared/types/api'
import { formatEventSchedule, hasRsvpActivity, isUpcomingEvent } from '~/utils/format-event'

definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})

const { t, locale } = useI18n()
const { user } = useAuth()
const localePath = useLocalePath()
const catalog = useCatalogLabel()

const { data, pending, error, refresh } = await useFetch<{ data: EventSummary[] }>('/api/v1/events')
const events = computed(() => data.value?.data ?? [])

const upcoming = computed(() =>
  events.value
    .filter((item) => isUpcomingEvent(item.scheduledAt) && item.status !== 'archived')
    .sort((a, b) => {
      const aTime = a.scheduledAt ? new Date(a.scheduledAt).getTime() : Number.POSITIVE_INFINITY
      const bTime = b.scheduledAt ? new Date(b.scheduledAt).getTime() : Number.POSITIVE_INFINITY
      return aTime - bTime
    })
    .slice(0, 3),
)

const recent = computed(() =>
  events.value
    .filter((item) => !isUpcomingEvent(item.scheduledAt))
    .slice(0, 3),
)

const rsvpHighlights = computed(() =>
  events.value.filter((item) => hasRsvpActivity(item.rsvp)).slice(0, 3),
)

const isEmpty = computed(() => !pending.value && !error.value && events.value.length === 0)
</script>

<template>
  <div>
    <header>
      <p class="text-xs tracking-[0.2em] text-accent">{{ t('panel.overviewKicker') }}</p>

      <h1 class="mt-2 font-display text-3xl text-foreground sm:text-4xl">
        {{ t('panel.hello', { name: user?.name ?? '' }) }}
      </h1>

      <p class="mt-3 max-w-2xl text-sm leading-7 text-foreground-muted">
        {{ t('panel.overviewLead') }}
      </p>
    </header>

    <UiAppSkeletonGroup v-if="pending" class="mt-10 gap-4">
      <UiAppSkeleton height="8rem" />

      <UiAppSkeleton height="6rem" />
    </UiAppSkeletonGroup>

    <div v-else-if="error" class="mt-10">
      <UiAppAlert tone="danger" role="alert">
        {{ t('panel.loadError') }}
      </UiAppAlert>

      <UiAppButton class="mt-4" variant="outline" @click="refresh()">
        {{ t('panel.retry') }}
      </UiAppButton>
    </div>

    <section v-else-if="isEmpty" class="mt-10" :aria-label="t('panel.emptyHostTitle')">
      <div class="paper-panel p-2 sm:p-4">
        <UiAppEmptyState
          :title="t('panel.emptyHostTitle')"
          :description="t('panel.emptyHostBody')"
        >
          <template #action>
            <UiAppButton to="/panel/events/create">
              {{ t('panel.emptyHostCta') }}
            </UiAppButton>
          </template>
        </UiAppEmptyState>
      </div>

      <ul class="mt-8 grid gap-4 text-sm text-foreground-secondary sm:grid-cols-3">
        <li class="border-s-2 border-accent/40 ps-4">
          <p class="font-medium text-foreground">{{ t('panel.emptyHostSteps.createTitle') }}</p>

          <p class="mt-1 leading-6">{{ t('panel.emptyHostSteps.createBody') }}</p>
        </li>

        <li class="border-s-2 border-accent/40 ps-4">
          <p class="font-medium text-foreground">{{ t('panel.emptyHostSteps.inviteTitle') }}</p>

          <p class="mt-1 leading-6">{{ t('panel.emptyHostSteps.inviteBody') }}</p>
        </li>

        <li class="border-s-2 border-accent/40 ps-4">
          <p class="font-medium text-foreground">{{ t('panel.emptyHostSteps.rsvpTitle') }}</p>

          <p class="mt-1 leading-6">{{ t('panel.emptyHostSteps.rsvpBody') }}</p>
        </li>
      </ul>
    </section>

    <div v-else class="mt-10 space-y-10">
      <div class="flex flex-wrap gap-3">
        <UiAppButton to="/panel/events/create">{{ t('panel.newEvent') }}</UiAppButton>

        <UiAppButton to="/panel/events" variant="outline">{{ t('panel.allEvents') }}</UiAppButton>
      </div>

      <section aria-labelledby="upcoming-heading">
        <div class="flex items-end justify-between gap-3">
          <h2 id="upcoming-heading" class="font-display text-2xl">
            {{ t('panel.overviewUpcoming') }}
          </h2>
        </div>

        <ul v-if="upcoming.length" class="mt-4 grid gap-3">
          <li
            v-for="item in upcoming"
            :key="item.id"
            class="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 last:border-b-0"
          >
            <div class="min-w-0">
              <NuxtLink
                :to="localePath(`/panel/events/${item.id}`)"
                class="font-medium text-foreground hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                {{ item.title }}
              </NuxtLink>

              <p class="mt-1 text-sm text-foreground-muted">
                {{ catalog.eventType(item.type.slug, item.type.name) }}
                ·
                {{ formatEventSchedule({
                  scheduledAt: item.scheduledAt,
                  hasStartTime: item.hasStartTime,
                  timezone: item.timezone,
                  locale,
                }) ?? t('panel.eventsList.noDate') }}
              </p>
            </div>

            <UiAppButton :to="`/panel/events/${item.id}`" size="sm" variant="outline">
              {{ t('panel.eventsList.open') }}
            </UiAppButton>
          </li>
        </ul>

        <p v-else class="mt-3 text-sm text-foreground-muted">
          {{ t('panel.overviewNoUpcoming') }}
        </p>
      </section>

      <section v-if="rsvpHighlights.length" aria-labelledby="rsvp-heading">
        <h2 id="rsvp-heading" class="font-display text-2xl">
          {{ t('panel.overviewRsvp') }}
        </h2>

        <ul class="mt-4 grid gap-3">
          <li
            v-for="item in rsvpHighlights"
            :key="item.id"
            class="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 last:border-b-0"
          >
            <div>
              <p class="font-medium text-foreground">{{ item.title }}</p>

              <p class="mt-1 text-sm text-foreground-muted">
                {{ t('panel.eventsList.rsvpSummary', {
                  accepted: item.rsvp.accepted,
                  total: item.rsvp.total,
                }) }}
              </p>
            </div>

            <UiAppButton :to="`/panel/events/${item.id}/rsvp`" size="sm" variant="ghost">
              {{ t('panel.overviewViewRsvp') }}
            </UiAppButton>
          </li>
        </ul>
      </section>

      <section v-if="recent.length" aria-labelledby="recent-heading">
        <h2 id="recent-heading" class="font-display text-2xl">
          {{ t('panel.overviewRecent') }}
        </h2>

        <ul class="mt-4 grid gap-3">
          <li
            v-for="item in recent"
            :key="item.id"
            class="flex flex-wrap items-center justify-between gap-3 border-b border-border py-3 last:border-b-0"
          >
            <div class="min-w-0">
              <NuxtLink
                :to="localePath(`/panel/events/${item.id}`)"
                class="font-medium text-foreground hover:text-primary"
              >
                {{ item.title }}
              </NuxtLink>

              <p class="mt-1 text-sm text-foreground-muted">
                {{ catalog.status(item.status, item.status) }}
                ·
                {{ formatEventSchedule({
                  scheduledAt: item.scheduledAt,
                  hasStartTime: item.hasStartTime,
                  timezone: item.timezone,
                  locale,
                }) ?? t('panel.eventsList.noDate') }}
              </p>
            </div>

            <UiAppButton :to="`/panel/events/${item.id}`" size="sm" variant="ghost">
              {{ t('panel.eventsList.open') }}
            </UiAppButton>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
