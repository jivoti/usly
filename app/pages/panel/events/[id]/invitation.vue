<script setup lang="ts">
import type {
  InvitationDetail,
  InvitationTemplateSummary,
  InvitationWriteResult,
} from '#shared/types/api'
import { invitationTone } from '~/utils/format-event'

const { t, locale } = useI18n()
const catalog = useCatalogLabel()
const route = useRoute()
const eventId = computed(() => String(route.params.id))

const editing = ref(false)
const builderRef = ref<{ dirty?: boolean } | null>(null)

const {
  data: invitationData,
  pending,
  error,
  refresh,
} = await useFetch<{ data: InvitationDetail }>(
  () => `/api/v1/events/${eventId.value}/invitation`,
  { watch: [eventId] },
)

const { data: templatesData } = await useFetch<{ data: InvitationTemplateSummary[] }>(
  '/api/v1/invitation-templates',
)

const invitation = computed(() => invitationData.value?.data ?? null)
const templates = computed(() => templatesData.value?.data ?? [])

const updatedLabel = computed(() => {
  if (!invitation.value?.updatedAt) {
    return ''
  }

  return new Intl.DateTimeFormat(locale.value === 'fa' ? 'fa-IR' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Tehran',
  }).format(new Date(invitation.value.updatedAt))
})

function templateNameKey(slug: string) {
  if (slug === 'garden-soft') {
    return 'panel.invitationBuilder.templates.gardenSoft.name'
  }

  if (slug === 'modern-ink') {
    return 'panel.invitationBuilder.templates.modernInk.name'
  }

  return 'panel.invitationBuilder.templates.classicWarm.name'
}

async function onSaved(_result: InvitationWriteResult) {
  await refresh()
  editing.value = false
}

function openBuilder() {
  editing.value = true
}

function closeBuilder() {
  if (builderRef.value?.dirty) {
    const leave = window.confirm(t('panel.invitationBuilder.unsavedConfirm'))
    if (!leave) {
      return
    }
  }

  editing.value = false
}
</script>

<template>
  <section class="space-y-6" :aria-label="t('panel.eventNav.invitation')">
    <UiAppSkeletonGroup v-if="pending && !invitation" class="gap-3">
      <UiAppSkeleton height="6rem" />

      <UiAppSkeleton height="12rem" />
    </UiAppSkeletonGroup>

    <UiAppAlert v-else-if="error" tone="danger" role="alert">
      {{ t('panel.invitationBuilder.loadError') }}
    </UiAppAlert>

    <template v-else-if="invitation">
      <div v-if="!editing" class="space-y-6">
        <header class="paper-panel space-y-4 p-5 sm:p-6">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0">
              <h2 class="font-display text-2xl text-foreground">
                {{ t('panel.invitationBuilder.overviewTitle') }}
              </h2>

              <p class="mt-1 text-sm text-foreground-muted">
                {{ t('panel.invitationBuilder.overviewLead') }}
              </p>
            </div>

            <UiAppBadge :tone="invitationTone(invitation.status)">
              {{ catalog.invitationStatus(invitation.status, invitation.status) }}
            </UiAppBadge>
          </div>

          <dl class="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt class="text-foreground-muted">
                {{ t('panel.invitationBuilder.statusLabel') }}
              </dt>

              <dd class="mt-0.5 font-medium text-foreground">
                {{ catalog.invitationStatus(invitation.status, invitation.status) }}
              </dd>
            </div>

            <div>
              <dt class="text-foreground-muted">
                {{ t('panel.invitationBuilder.templateLabel') }}
              </dt>

              <dd class="mt-0.5 font-medium text-foreground">
                {{ t(templateNameKey(invitation.templateSlug)) }}
              </dd>
            </div>

            <div>
              <dt class="text-foreground-muted">
                {{ t('panel.invitationBuilder.headlineLabel') }}
              </dt>

              <dd class="mt-0.5 font-medium text-foreground">
                {{ invitation.titleOverride || invitation.event.title }}
              </dd>
            </div>

            <div>
              <dt class="text-foreground-muted">
                {{ t('panel.invitationBuilder.updatedLabel') }}
              </dt>

              <dd class="mt-0.5 font-medium text-foreground">
                {{ updatedLabel }}
              </dd>
            </div>
          </dl>

          <p class="text-xs text-foreground-muted">
            {{ t('panel.invitationBuilder.draftNote') }}
          </p>

          <div class="flex flex-wrap gap-3">
            <UiAppButton type="button" @click="openBuilder">
              {{ t('panel.invitationBuilder.openBuilder') }}
            </UiAppButton>
          </div>
        </header>

        <div class="space-y-3">
          <h3 class="font-display text-xl text-foreground">
            {{ t('panel.invitationBuilder.previewTitle') }}
          </h3>

          <InvitationCanvas
            :template-slug="invitation.templateSlug"
            :headline="invitation.titleOverride || invitation.event.title"
            :message="invitation.message"
            :config="invitation.config"
            :event="invitation.event"
            draft-preview
          />
        </div>
      </div>

      <div v-else class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-display text-2xl text-foreground">
              {{ t('panel.invitationBuilder.builderTitle') }}
            </h2>

            <p class="mt-1 text-sm text-foreground-muted">
              {{ t('panel.invitationBuilder.builderLead') }}
            </p>
          </div>

          <UiAppButton type="button" variant="ghost" @click="closeBuilder">
            {{ t('panel.invitationBuilder.backToOverview') }}
          </UiAppButton>
        </div>

        <PanelInvitationBuilder
          ref="builderRef"
          :event-id="eventId"
          :initial="invitation"
          :templates="templates"
          @saved="onSaved"
        />
      </div>
    </template>
  </section>
</template>
