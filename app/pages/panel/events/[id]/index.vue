<script setup lang="ts">
import type { EventDetail } from '#shared/types/api'
import { hasRsvpActivity, invitationTone } from '~/utils/format-event'

const { t } = useI18n()
const localePath = useLocalePath()
const catalog = useCatalogLabel()
const event = inject<Ref<EventDetail | null>>('hostEvent')

const detail = computed(() => event?.value ?? null)
</script>

<template>
  <div v-if="detail" class="space-y-8">
    <section aria-labelledby="event-info-heading">
      <h2 id="event-info-heading" class="font-display text-xl">
        {{ t('panel.eventOverview.infoTitle') }}
      </h2>

      <dl class="mt-4 grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt class="text-foreground-muted">{{ t('panel.eventType') }}</dt>

          <dd class="mt-1 text-foreground">
            {{ catalog.eventType(detail.type.slug, detail.type.name) }}
          </dd>
        </div>

        <div>
          <dt class="text-foreground-muted">{{ t('panel.eventOverview.timezone') }}</dt>

          <dd class="mt-1 text-foreground">{{ detail.timezone }}</dd>
        </div>

        <div v-if="detail.venueName">
          <dt class="text-foreground-muted">{{ t('panel.eventOverview.venue') }}</dt>

          <dd class="mt-1 text-foreground">
            {{ detail.venueName }}
            <span v-if="detail.venueAddress" class="block text-foreground-muted">
              {{ detail.venueAddress }}
            </span>
          </dd>
        </div>

        <div v-if="detail.description" class="sm:col-span-2">
          <dt class="text-foreground-muted">{{ t('panel.eventOverview.description') }}</dt>

          <dd class="mt-1 leading-7 text-foreground">{{ detail.description }}</dd>
        </div>
      </dl>
    </section>

    <section class="grid gap-4 md:grid-cols-3" aria-label="Summaries">
      <div class="border-s-2 border-primary/40 ps-4">
        <h3 class="text-sm font-medium text-foreground">
          {{ t('panel.eventOverview.invitationTitle') }}
        </h3>

        <p class="mt-2">
          <UiAppBadge
            v-if="detail.invitationStatus"
            :tone="invitationTone(detail.invitationStatus)"
          >
            {{ catalog.invitationStatus(detail.invitationStatus, detail.invitationStatus) }}
          </UiAppBadge>

          <span v-else class="text-sm text-foreground-muted">
            {{ t('panel.eventOverview.invitationNone') }}
          </span>
        </p>

        <UiAppButton
          class="mt-4"
          size="sm"
          variant="outline"
          :to="`/panel/events/${detail.id}/invitation`"
        >
          {{ t('panel.eventOverview.invitationAction') }}
        </UiAppButton>
      </div>

      <div class="border-s-2 border-accent/40 ps-4">
        <h3 class="text-sm font-medium text-foreground">
          {{ t('panel.eventOverview.guestsTitle') }}
        </h3>

        <p class="mt-2 text-2xl font-display text-foreground">
          {{ detail.rsvp.total }}
        </p>

        <p class="mt-1 text-sm text-foreground-muted">
          {{ t('panel.eventOverview.guestsHint') }}
        </p>

        <UiAppButton
          class="mt-4"
          size="sm"
          variant="outline"
          :to="`/panel/events/${detail.id}/guests`"
        >
          {{ t('panel.eventOverview.guestsAction') }}
        </UiAppButton>
      </div>

      <div class="border-s-2 border-border-strong ps-4">
        <h3 class="text-sm font-medium text-foreground">
          {{ t('panel.eventOverview.rsvpTitle') }}
        </h3>

        <template v-if="hasRsvpActivity(detail.rsvp)">
          <p class="mt-2 text-sm text-foreground-secondary">
            {{ t('panel.eventOverview.rsvpBreakdown', {
              accepted: detail.rsvp.accepted,
              pending: detail.rsvp.pending,
              declined: detail.rsvp.declined,
              maybe: detail.rsvp.maybe,
            }) }}
          </p>
        </template>

        <p v-else class="mt-2 text-sm text-foreground-muted">
          {{ t('panel.eventOverview.rsvpEmpty') }}
        </p>

        <UiAppButton
          class="mt-4"
          size="sm"
          variant="outline"
          :to="`/panel/events/${detail.id}/rsvp`"
        >
          {{ t('panel.eventOverview.rsvpAction') }}
        </UiAppButton>
      </div>
    </section>

    <section aria-labelledby="quick-actions-heading">
      <h2 id="quick-actions-heading" class="font-display text-xl">
        {{ t('panel.eventOverview.actionsTitle') }}
      </h2>

      <div class="mt-4 flex flex-wrap gap-3">
        <UiAppButton :to="`/panel/events/${detail.id}/invitation`">
          {{ t('panel.eventNav.invitation') }}
        </UiAppButton>

        <UiAppButton :to="`/panel/events/${detail.id}/guests`" variant="outline">
          {{ t('panel.eventNav.guests') }}
        </UiAppButton>

        <UiAppButton :to="localePath('/panel/events')" variant="ghost">
          {{ t('panel.backToList') }}
        </UiAppButton>
      </div>
    </section>
  </div>
</template>
