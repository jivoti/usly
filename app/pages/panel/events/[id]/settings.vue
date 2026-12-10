<script setup lang="ts">
import type { EventDetail, EventWriteResult } from '#shared/types/api'

const { t } = useI18n()
const localePath = useLocalePath()
const event = inject<Ref<EventDetail | null>>('hostEvent')
const refreshHostEvent = inject<() => Promise<unknown>>('refreshHostEvent')

const detail = computed(() => event?.value ?? null)
const savedFlash = ref(false)

async function onSuccess(_result: EventWriteResult) {
  savedFlash.value = true

  if (refreshHostEvent) {
    await refreshHostEvent()
  }

  await navigateTo(localePath(`/panel/events/${detail.value?.id}`))
}
</script>

<template>
  <div v-if="detail" class="mx-auto w-full max-w-2xl">
    <header class="mb-8">
      <h2 class="font-display text-2xl text-foreground">
        {{ t('panel.eventForm.editTitle') }}
      </h2>

      <p class="mt-2 text-sm leading-7 text-foreground-muted">
        {{ t('panel.eventForm.editLead') }}
      </p>
    </header>

    <UiAppAlert v-if="savedFlash" class="mb-6" tone="success" role="status">
      {{ t('panel.eventForm.updateSuccess') }}
    </UiAppAlert>

    <PanelEventForm
      mode="edit"
      :event-id="detail.id"
      :initial="detail"
      :cancel-to="`/panel/events/${detail.id}`"
      @success="onSuccess"
    />
  </div>
</template>
