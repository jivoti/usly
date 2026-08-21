<script setup lang="ts">
import type { PublicInvitation } from '#shared/types/api'
import { localeByCode } from '#shared/config/locales'

definePageMeta({
  layout: 'invitation',
})

const { t, locale } = useI18n()
const catalog = useCatalogLabel()
const route = useRoute()
const token = computed(() => String(route.params.token || ''))

const { data } = await useFetch<{ data: PublicInvitation }>(
  () => `/api/v1/invitations/public/${token.value}`,
)

const invitation = computed(() => data.value?.data)

useSeoMeta({
  title: () => invitation.value?.title
    ? `${invitation.value.title} | Usly`
    : t('seo.inviteFallbackTitle'),
  description: () => invitation.value?.message || t('seo.inviteFallbackDescription'),
})

const dateLabel = computed(() => {
  if (!invitation.value?.event.scheduledAt) {
    return null
  }

  return new Intl.DateTimeFormat(localeByCode(locale.value).language, {
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(new Date(invitation.value.event.scheduledAt))
})
</script>

<template>
  <div>
    <p class="text-xs tracking-[0.35em] text-gold">{{ t('invite.kicker') }}</p>
    <template v-if="invitation">
      <p class="mt-4 text-sm text-ink-muted">
        {{ catalog.eventType(invitation.event.typeSlug, invitation.event.typeName) }}
      </p>
      <h1 class="mt-2 font-display text-5xl leading-tight text-ink">{{ invitation.title }}</h1>
      <OrnamentGoldRule class="mx-auto my-8 max-w-40" />
      <p class="font-display text-2xl text-burgundy">{{ t('invite.youAreInvited') }}</p>
      <p v-if="invitation.message" class="mt-6 text-sm leading-8 text-ink-soft">
        {{ invitation.message }}
      </p>
      <p v-if="dateLabel" class="mt-6 text-sm text-ink-muted">{{ dateLabel }}</p>
      <p v-if="invitation.event.venueName" class="mt-2 text-sm text-ink-muted">
        {{ invitation.event.venueName }}
        <span v-if="invitation.event.venueAddress"> · {{ invitation.event.venueAddress }}</span>
      </p>
    </template>
    <template v-else>
      <h1 class="mt-6 font-display text-4xl">{{ t('invite.missingTitle') }}</h1>
      <p class="mt-4 text-sm text-ink-muted">
        {{ t('invite.missingBody') }}
      </p>
    </template>
  </div>
</template>
