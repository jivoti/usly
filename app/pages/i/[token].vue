<script setup lang="ts">
import type { PublicInvitation } from '#shared/types/api'

definePageMeta({
  layout: 'invitation',
})

const route = useRoute()
const token = computed(() => String(route.params.token || ''))

const { data, error } = await useFetch<{ data: PublicInvitation }>(
  () => `/api/v1/invitations/public/${token.value}`,
)

const invitation = computed(() => data.value?.data)

useSeoMeta({
  title: () => invitation.value?.title ? `${invitation.value.title} | Usly` : 'دعوت‌نامه | Usly',
  description: () => invitation.value?.message || 'شما دعوت شده‌اید.',
})

const dateLabel = computed(() => {
  if (!invitation.value?.event.scheduledAt) {
    return null
  }

  return new Intl.DateTimeFormat('fa-IR', {
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(new Date(invitation.value.event.scheduledAt))
})
</script>

<template>
  <div>
    <p class="text-xs tracking-[0.35em] text-gold">USLY INVITATION</p>
    <template v-if="invitation">
      <p class="mt-4 text-sm text-ink-muted">{{ invitation.event.typeName }}</p>
      <h1 class="mt-2 font-display text-5xl leading-tight text-ink">{{ invitation.title }}</h1>
      <OrnamentGoldRule class="mx-auto my-8 max-w-40" />
      <p class="font-display text-2xl text-burgundy">شما دعوتید</p>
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
      <h1 class="mt-6 font-display text-4xl">دعوت‌نامه در دسترس نیست</h1>
      <p class="mt-4 text-sm text-ink-muted">
        {{ error?.data?.data?.message || 'این لینک منقضی شده یا نادرست است.' }}
      </p>
    </template>
  </div>
</template>
