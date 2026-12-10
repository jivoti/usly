<script setup lang="ts">
import type { PublicInvitation } from '#shared/types/api'

definePageMeta({
  layout: 'invitation',
})

const { t } = useI18n()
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
</script>

<template>
  <div>
    <template v-if="invitation">
      <InvitationCanvas
        :template-slug="invitation.templateSlug"
        :headline="invitation.title"
        :message="invitation.message"
        :config="invitation.config"
        :event="invitation.event"
      />
    </template>

    <template v-else>
      <p class="text-xs tracking-[0.35em] text-gold">{{ t('invite.kicker') }}</p>

      <h1 class="mt-6 font-display text-4xl">{{ t('invite.missingTitle') }}</h1>

      <p class="mt-4 text-sm text-ink-muted">
        {{ t('invite.missingBody') }}
      </p>
    </template>
  </div>
</template>
