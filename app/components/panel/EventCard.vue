<script setup lang="ts">
import type { EventSummary } from '#shared/types/api'
import {
  eventStatusTone,
  formatEventSchedule,
  hasRsvpActivity,
  invitationTone,
} from '~/utils/format-event'

const props = defineProps<{
  event: EventSummary
}>()

const { t, locale } = useI18n()
const localePath = useLocalePath()
const catalog = useCatalogLabel()

const dateLabel = computed(() =>
  formatEventSchedule({
    scheduledAt: props.event.scheduledAt,
    hasStartTime: props.event.hasStartTime,
    timezone: props.event.timezone,
    locale: locale.value,
  }) ?? t('panel.eventsList.noDate'),
)

const rsvpLabel = computed(() => {
  if (!hasRsvpActivity(props.event.rsvp)) {
    return null
  }

  return t('panel.eventsList.rsvpSummary', {
    accepted: props.event.rsvp.accepted,
    total: props.event.rsvp.total,
  })
})
</script>

<template>
  <article class="paper-panel flex flex-col gap-4 p-5 transition-colors hover:border-primary/30">
    <div class="flex flex-wrap items-start justify-between gap-3">
      <div class="min-w-0 flex-1">
        <h2 class="font-display text-2xl text-foreground">
          <NuxtLink
            :to="localePath(`/panel/events/${event.id}`)"
            class="rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            {{ event.title }}
          </NuxtLink>
        </h2>

        <p class="mt-1 text-sm text-foreground-muted">
          {{ catalog.eventType(event.type.slug, event.type.name) }}
          ·
          {{ dateLabel }}
        </p>
      </div>

      <UiAppBadge :tone="eventStatusTone(event.status)">
        {{ catalog.status(event.status, event.status) }}
      </UiAppBadge>
    </div>

    <div class="flex flex-wrap items-center gap-2 text-sm text-foreground-secondary">
      <UiAppBadge
        v-if="event.invitationStatus"
        :tone="invitationTone(event.invitationStatus)"
      >
        {{ t('panel.eventsList.invitation') }}:
        {{ catalog.invitationStatus(event.invitationStatus, event.invitationStatus) }}
      </UiAppBadge>

      <span v-if="rsvpLabel" class="text-foreground-muted">
        {{ rsvpLabel }}
      </span>
    </div>

    <div>
      <UiAppButton :to="`/panel/events/${event.id}`" size="sm">
        {{ t('panel.eventsList.open') }}
      </UiAppButton>
    </div>
  </article>
</template>
