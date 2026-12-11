<script setup lang="ts">
import type { PublicInvitation } from '#shared/types/api'

definePageMeta({
  layout: 'invitation',
})

const { t } = useI18n()
const route = useRoute()
const token = computed(() => String(route.params.token || ''))

const { data, error } = await useFetch<{ data: PublicInvitation }>(
  () => `/api/v1/invitations/public/${token.value}`,
  {
    key: () => `public-invitation:${token.value}`,
    // Always revalidate — Active→Closed must not linger from client cache.
    getCachedData: () => undefined,
  },
)

const invitation = computed(() => data.value?.data)
const unavailable = computed(() => !invitation.value || Boolean(error.value))

useSeoMeta({
  title: () => invitation.value?.title
    ? `${invitation.value.title} | Usly`
    : t('seo.inviteFallbackTitle'),
  description: () => invitation.value?.message
    || (unavailable.value ? t('invite.missingBody') : t('seo.inviteFallbackDescription')),
  robots: 'noindex, nofollow',
  ogTitle: () => invitation.value?.title
    ? `${invitation.value.title} | Usly`
    : t('seo.inviteFallbackTitle'),
  ogDescription: () => invitation.value?.message || undefined,
})

useHead({
  meta: [
    { name: 'robots', content: 'noindex, nofollow' },
    { name: 'googlebot', content: 'noindex, nofollow' },
  ],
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
      <article
        class="rounded-card border border-border bg-surface px-6 py-12 text-center sm:px-10"
        role="status"
      >
        <p class="text-xs tracking-[0.35em] text-foreground-muted">
          {{ t('invite.kicker') }}
        </p>

        <h1 class="mt-6 font-display text-3xl text-foreground sm:text-4xl">
          {{ t('invite.missingTitle') }}
        </h1>

        <p class="mt-4 text-sm leading-7 text-foreground-muted">
          {{ t('invite.missingBody') }}
        </p>
      </article>
    </template>
  </div>
</template>
