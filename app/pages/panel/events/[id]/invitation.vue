<script setup lang="ts">
import type {
  InvitationDetail,
  InvitationLifecycleResult,
  InvitationTemplateSummary,
  InvitationWriteResult,
} from '#shared/types/api'
import { api, getApiErrorMessage } from '~/utils/api'
import { invitationTone } from '~/utils/format-event'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const catalog = useCatalogLabel()
const route = useRoute()
const eventId = computed(() => String(route.params.id))

const editing = ref(false)
const builderRef = ref<{ dirty?: boolean } | null>(null)
const lifecyclePending = ref(false)
const lifecycleMessage = ref<{ tone: 'success' | 'danger' | 'info'; text: string } | null>(null)
const copyFeedback = ref('')
const pendingAction = ref<'publish' | 'close' | 'reopen' | null>(null)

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

const publicPath = computed(() => {
  if (!invitation.value?.publicToken) {
    return ''
  }

  return localePath(`/i/${invitation.value.publicToken}`)
})

const publicAbsoluteUrl = computed(() => {
  if (!import.meta.client || !publicPath.value) {
    return publicPath.value
  }

  return new URL(publicPath.value, window.location.origin).toString()
})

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

function statusNoteKey(status: string) {
  if (status === 'active') {
    return 'panel.invitationBuilder.activeNote'
  }

  if (status === 'closed') {
    return 'panel.invitationBuilder.closedNote'
  }

  return 'panel.invitationBuilder.draftNote'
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

const confirmCopy = computed(() => {
  switch (pendingAction.value) {
    case 'publish':
      return {
        title: t('panel.invitationBuilder.publishConfirmTitle'),
        body: t('panel.invitationBuilder.publishConfirm'),
        confirm: t('panel.invitationBuilder.publish'),
      }
    case 'close':
      return {
        title: t('panel.invitationBuilder.closeConfirmTitle'),
        body: t('panel.invitationBuilder.closeConfirm'),
        confirm: t('panel.invitationBuilder.close'),
      }
    case 'reopen':
      return {
        title: t('panel.invitationBuilder.reopenConfirmTitle'),
        body: t('panel.invitationBuilder.reopenConfirm'),
        confirm: t('panel.invitationBuilder.reopen'),
      }
    default:
      return null
  }
})

function requestLifecycle(action: 'publish' | 'close' | 'reopen') {
  if (!invitation.value || lifecyclePending.value) {
    return
  }

  pendingAction.value = action
  lifecycleMessage.value = null
}

function cancelLifecycle() {
  if (lifecyclePending.value) {
    return
  }

  pendingAction.value = null
}

async function confirmLifecycle() {
  const action = pendingAction.value
  if (!action || !invitation.value || lifecyclePending.value) {
    return
  }

  const successKey = action === 'publish'
    ? 'panel.invitationBuilder.publishSuccess'
    : action === 'close'
      ? 'panel.invitationBuilder.closeSuccess'
      : 'panel.invitationBuilder.reopenSuccess'

  lifecyclePending.value = true
  copyFeedback.value = ''

  try {
    await api<InvitationLifecycleResult>(
      `/api/v1/events/${eventId.value}/invitation/${action}`,
      { method: 'POST' },
    )
    await refresh()
    pendingAction.value = null
    lifecycleMessage.value = {
      tone: 'success',
      text: t(successKey),
    }
  }
  catch (err) {
    lifecycleMessage.value = {
      tone: 'danger',
      text: getApiErrorMessage(err, t('panel.invitationBuilder.lifecycleFailed')),
    }
  }
  finally {
    lifecyclePending.value = false
  }
}

async function copyPublicUrl() {
  if (!publicAbsoluteUrl.value) {
    return
  }

  try {
    await navigator.clipboard.writeText(publicAbsoluteUrl.value)
    copyFeedback.value = t('panel.invitationBuilder.copySuccess')
  }
  catch {
    copyFeedback.value = t('panel.invitationBuilder.copyFailed')
  }
}

function openPublicPage() {
  if (!publicPath.value) {
    return
  }

  window.open(publicPath.value, '_blank', 'noopener,noreferrer')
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
            {{ t(statusNoteKey(invitation.status)) }}
          </p>

          <UiAppAlert
            v-if="lifecycleMessage"
            :tone="lifecycleMessage.tone"
            role="status"
          >
            {{ lifecycleMessage.text }}
          </UiAppAlert>

          <div
            v-if="confirmCopy"
            class="space-y-3 rounded-card border border-border bg-surface-muted/50 p-4"
            role="alertdialog"
            :aria-label="confirmCopy.title"
          >
            <h3 class="font-display text-lg text-foreground">
              {{ confirmCopy.title }}
            </h3>

            <p class="text-sm leading-7 text-foreground-secondary">
              {{ confirmCopy.body }}
            </p>

            <div class="flex flex-wrap gap-2">
              <UiAppButton
                type="button"
                :variant="pendingAction === 'close' ? 'danger' : 'secondary'"
                :disabled="lifecyclePending"
                :loading="lifecyclePending"
                @click="confirmLifecycle"
              >
                {{ confirmCopy.confirm }}
              </UiAppButton>

              <UiAppButton
                type="button"
                variant="ghost"
                :disabled="lifecyclePending"
                @click="cancelLifecycle"
              >
                {{ t('panel.invitationBuilder.cancelConfirm') }}
              </UiAppButton>
            </div>
          </div>

          <div
            v-if="invitation.status === 'active' || invitation.status === 'closed'"
            class="space-y-2 rounded-card border border-border bg-surface-muted/40 p-4"
          >
            <p class="text-sm font-medium text-foreground">
              {{ t('panel.invitationBuilder.publicUrlLabel') }}
            </p>

            <p class="break-all font-mono text-xs text-foreground-secondary" dir="ltr">
              {{ publicAbsoluteUrl || publicPath }}
            </p>

            <p
              v-if="invitation.status === 'closed'"
              class="text-xs text-foreground-muted"
            >
              {{ t('panel.invitationBuilder.publicUrlClosedHint') }}
            </p>

            <div class="flex flex-wrap gap-2">
              <UiAppButton
                type="button"
                variant="secondary"
                size="sm"
                :disabled="lifecyclePending"
                @click="copyPublicUrl"
              >
                {{ t('panel.invitationBuilder.copyUrl') }}
              </UiAppButton>

              <UiAppButton
                v-if="invitation.status === 'active'"
                type="button"
                variant="ghost"
                size="sm"
                :disabled="lifecyclePending"
                @click="openPublicPage"
              >
                {{ t('panel.invitationBuilder.openPublic') }}
              </UiAppButton>
            </div>

            <p
              v-if="copyFeedback"
              class="text-xs text-foreground-muted"
              role="status"
            >
              {{ copyFeedback }}
            </p>
          </div>

          <div class="flex flex-wrap gap-3">
            <UiAppButton type="button" @click="openBuilder">
              {{ t('panel.invitationBuilder.openBuilder') }}
            </UiAppButton>

            <UiAppButton
              v-if="invitation.status === 'draft'"
              type="button"
              variant="secondary"
              :disabled="lifecyclePending || pendingAction !== null"
              @click="requestLifecycle('publish')"
            >
              {{ t('panel.invitationBuilder.publish') }}
            </UiAppButton>

            <UiAppButton
              v-if="invitation.status === 'active'"
              type="button"
              variant="danger"
              :disabled="lifecyclePending || pendingAction !== null"
              @click="requestLifecycle('close')"
            >
              {{ t('panel.invitationBuilder.close') }}
            </UiAppButton>

            <UiAppButton
              v-if="invitation.status === 'closed'"
              type="button"
              variant="secondary"
              :disabled="lifecyclePending || pendingAction !== null"
              @click="requestLifecycle('reopen')"
            >
              {{ t('panel.invitationBuilder.reopen') }}
            </UiAppButton>
          </div>
        </header>

        <div class="space-y-3">
          <h3 class="font-display text-xl text-foreground">
            {{
              invitation.status === 'draft'
                ? t('panel.invitationBuilder.previewTitle')
                : t('panel.invitationBuilder.savedPreviewTitle')
            }}
          </h3>

          <InvitationCanvas
            :template-slug="invitation.templateSlug"
            :headline="invitation.titleOverride || invitation.event.title"
            :message="invitation.message"
            :config="invitation.config"
            :event="invitation.event"
            :draft-preview="invitation.status === 'draft'"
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
