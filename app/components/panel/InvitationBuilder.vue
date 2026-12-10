<script setup lang="ts">
import type {
  InvitationDetail,
  InvitationTemplateSummary,
  InvitationWriteResult,
} from '#shared/types/api'
import type { InvitationAccent } from '#shared/types/invitation-config'
import { mergeConfigForTemplateSwitch, normalizeInvitationConfig } from '#shared/utils/invitation-config'
import { getInvitationTemplate } from '#shared/utils/invitation-templates'
import { api } from '~/utils/api'

const props = defineProps<{
  eventId: string
  initial: InvitationDetail
  templates: InvitationTemplateSummary[]
}>()

const emit = defineEmits<{
  saved: [result: InvitationWriteResult]
}>()

const { t } = useI18n()
const toMessage = useApiError()

function templateNameKey(slug: string) {
  if (slug === 'garden-soft') {
    return 'panel.invitationBuilder.templates.gardenSoft'
  }

  if (slug === 'modern-ink') {
    return 'panel.invitationBuilder.templates.modernInk'
  }

  return 'panel.invitationBuilder.templates.classicWarm'
}

const templateSlug = ref(props.initial.templateSlug)
const titleOverride = ref(props.initial.titleOverride ?? '')
const message = ref(props.initial.message ?? '')
const intro = ref(props.initial.config.intro ?? '')
const accent = ref<InvitationAccent>(
  (props.initial.config.accent as InvitationAccent) || 'bronze',
)
const showDate = ref(props.initial.config.showDate !== false)
const showVenue = ref(props.initial.config.showVenue !== false)

const pending = ref(false)
const formError = ref('')
const successMessage = ref('')
const dirty = ref(false)

watch(
  [templateSlug, titleOverride, message, intro, accent, showDate, showVenue],
  () => {
    dirty.value = true
    successMessage.value = ''
  },
)

watch(templateSlug, (slug, previous) => {
  if (!previous || slug === previous) {
    return
  }

  const next = getInvitationTemplate(slug)
  // Keep intro/toggles; apply the new template's default accent.
  const merged = mergeConfigForTemplateSwitch(
    {
      intro: intro.value,
      accent: accent.value,
      showDate: showDate.value,
      showVenue: showVenue.value,
    },
    next.defaultAccent,
    false,
  )
  accent.value = merged.accent
})

const previewConfig = computed(() => normalizeInvitationConfig({
  intro: intro.value,
  accent: accent.value,
  showDate: showDate.value,
  showVenue: showVenue.value,
}))

const previewHeadline = computed(() =>
  titleOverride.value.trim() || props.initial.event.title,
)

const accents: InvitationAccent[] = ['bronze', 'wine', 'stone', 'forest']

function markClean() {
  dirty.value = false
}

async function onSubmit() {
  if (pending.value) {
    return
  }

  formError.value = ''
  successMessage.value = ''
  pending.value = true

  try {
    const result = await api<InvitationWriteResult>(`/api/v1/events/${props.eventId}/invitation`, {
      method: 'PATCH',
      body: {
        templateSlug: templateSlug.value,
        titleOverride: titleOverride.value.trim() || null,
        message: message.value.trim() || null,
        config: {
          intro: intro.value.trim() || null,
          accent: accent.value,
          showDate: showDate.value,
          showVenue: showVenue.value,
        },
      },
    })

    successMessage.value = t('panel.invitationBuilder.saveSuccess')
    markClean()
    emit('saved', result)
  } catch (error) {
    formError.value = toMessage(error, 'panel.invitationBuilder.saveFailed')
  } finally {
    pending.value = false
  }
}

onBeforeRouteLeave(() => {
  if (!dirty.value || pending.value) {
    return true
  }

  return window.confirm(t('panel.invitationBuilder.unsavedConfirm'))
})

defineExpose({ dirty })
</script>

<template>
  <form class="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]" novalidate @submit.prevent="onSubmit">
    <div class="space-y-8">
      <section aria-labelledby="invite-templates-heading" class="space-y-4">
        <div>
          <h2 id="invite-templates-heading" class="font-display text-xl text-foreground">
            {{ t('panel.invitationBuilder.sections.template') }}
          </h2>

          <p class="mt-1 text-sm text-foreground-muted">
            {{ t('panel.invitationBuilder.sections.templateHint') }}
          </p>
        </div>

        <div
          class="grid gap-3 sm:grid-cols-3"
          role="radiogroup"
          :aria-label="t('panel.invitationBuilder.sections.template')"
        >
          <button
            v-for="item in templates"
            :key="item.slug"
            type="button"
            class="rounded-card border p-3 text-start transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            :class="templateSlug === item.slug
              ? 'border-primary bg-primary/5'
              : 'border-border bg-surface hover:border-primary/40'"
            role="radio"
            :aria-checked="templateSlug === item.slug"
            @click="templateSlug = item.slug"
          >
            <span
              class="mb-2 block h-10 rounded-sm border border-border"
              :class="{
                'bg-[color-mix(in_srgb,var(--usly-color-surface)_88%,var(--usly-color-accent))]': item.defaultAccent === 'bronze',
                'bg-[color-mix(in_srgb,var(--usly-color-surface)_88%,var(--usly-color-primary))]': item.defaultAccent === 'wine',
                'bg-[color-mix(in_srgb,var(--usly-color-surface)_88%,var(--usly-color-text-muted))]': item.defaultAccent === 'stone',
                'bg-[color-mix(in_srgb,var(--usly-color-surface)_88%,var(--palette-success-500))]': item.defaultAccent === 'forest',
                'border-dashed': item.layout === 'garden',
                'border-b-2 border-b-primary': item.layout === 'modern',
              }"
              aria-hidden="true"
            />

            <span class="block text-sm font-medium text-foreground">
              {{ t(`${templateNameKey(item.slug)}.name`) }}
            </span>

            <span class="mt-1 block text-xs leading-5 text-foreground-muted">
              {{ t(`${templateNameKey(item.slug)}.description`) }}
            </span>

            <span
              v-if="templateSlug === item.slug"
              class="mt-2 inline-block text-[0.7rem] font-medium uppercase tracking-wide text-primary"
            >
              {{ t('panel.invitationBuilder.selected') }}
            </span>
          </button>
        </div>
      </section>

      <section aria-labelledby="invite-content-heading" class="space-y-4">
        <div>
          <h2 id="invite-content-heading" class="font-display text-xl text-foreground">
            {{ t('panel.invitationBuilder.sections.content') }}
          </h2>

          <p class="mt-1 text-sm text-foreground-muted">
            {{ t('panel.invitationBuilder.sections.contentHint') }}
          </p>
        </div>

        <UiAppField
          :label="t('panel.invitationBuilder.headline')"
          :hint="t('panel.invitationBuilder.headlineHint')"
        >
          <template #default="{ id, describedBy }">
            <UiAppInput
              :id="id"
              v-model="titleOverride"
              :described-by="describedBy"
              :placeholder="initial.event.title"
              maxlength="160"
              autocomplete="off"
            />
          </template>
        </UiAppField>

        <UiAppField
          :label="t('panel.invitationBuilder.intro')"
          :hint="t('panel.invitationBuilder.introHint')"
        >
          <template #default="{ id, describedBy }">
            <UiAppInput
              :id="id"
              v-model="intro"
              :described-by="describedBy"
              :placeholder="t('panel.invitationBuilder.introPlaceholder')"
              maxlength="280"
              autocomplete="off"
            />
          </template>
        </UiAppField>

        <UiAppField
          :label="t('panel.invitationBuilder.message')"
          :hint="t('panel.invitationBuilder.messageHint')"
        >
          <template #default="{ id, describedBy }">
            <UiAppTextarea
              :id="id"
              v-model="message"
              :described-by="describedBy"
              :placeholder="t('panel.invitationBuilder.messagePlaceholder')"
              rows="4"
              maxlength="2000"
            />
          </template>
        </UiAppField>
      </section>

      <section aria-labelledby="invite-visual-heading" class="space-y-4">
        <div>
          <h2 id="invite-visual-heading" class="font-display text-xl text-foreground">
            {{ t('panel.invitationBuilder.sections.visual') }}
          </h2>

          <p class="mt-1 text-sm text-foreground-muted">
            {{ t('panel.invitationBuilder.sections.visualHint') }}
          </p>
        </div>

        <UiAppField :label="t('panel.invitationBuilder.accent')">
          <template #default="{ id }">
            <UiAppSelect :id="id" v-model="accent">
              <option v-for="item in accents" :key="item" :value="item">
                {{ t(`panel.invitationBuilder.accents.${item}`) }}
              </option>
            </UiAppSelect>
          </template>
        </UiAppField>

        <div class="flex flex-col gap-3">
          <UiAppCheckbox v-model="showDate">
            {{ t('panel.invitationBuilder.showDate') }}
          </UiAppCheckbox>

          <UiAppCheckbox v-model="showVenue">
            {{ t('panel.invitationBuilder.showVenue') }}
          </UiAppCheckbox>
        </div>
      </section>

      <UiAppAlert v-if="formError" tone="danger" role="alert">
        {{ formError }}
      </UiAppAlert>

      <UiAppAlert v-if="successMessage" tone="success" role="status">
        {{ successMessage }}
      </UiAppAlert>

      <div class="flex flex-wrap items-center gap-3">
        <UiAppButton type="submit" :disabled="pending || !dirty" :loading="pending">
          {{ pending ? t('panel.invitationBuilder.saving') : t('panel.invitationBuilder.save') }}
        </UiAppButton>

        <p class="text-xs text-foreground-muted">
          {{ dirty ? t('panel.invitationBuilder.unsaved') : t('panel.invitationBuilder.savedState') }}
        </p>
      </div>

      <p class="text-xs text-foreground-muted">
        {{ t('panel.invitationBuilder.draftNote') }}
      </p>
    </div>

    <aside class="space-y-3 lg:sticky lg:top-24 lg:self-start" :aria-label="t('panel.invitationBuilder.previewLabel')">
      <h2 class="font-display text-xl text-foreground">
        {{ t('panel.invitationBuilder.previewTitle') }}
      </h2>

      <p class="text-sm text-foreground-muted">
        {{ t('panel.invitationBuilder.previewHint') }}
      </p>

      <InvitationCanvas
        :template-slug="templateSlug"
        :headline="previewHeadline"
        :message="message.trim() || null"
        :config="previewConfig"
        :event="initial.event"
        draft-preview
      />
    </aside>
  </form>
</template>
