<script setup lang="ts">
import type { EventWriteResult } from '#shared/types/api'

definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})

const { t } = useI18n()
const localePath = useLocalePath()

async function onSuccess(result: EventWriteResult) {
  await navigateTo(localePath(`/panel/events/${result.id}`))
}
</script>

<template>
  <div class="mx-auto w-full max-w-2xl">
    <header>
      <p class="text-xs tracking-[0.2em] text-accent">{{ t('panel.createKicker') }}</p>

      <h1 class="mt-2 font-display text-3xl text-foreground sm:text-4xl">
        {{ t('panel.createTitle') }}
      </h1>

      <p class="mt-3 max-w-xl text-sm leading-7 text-foreground-muted">
        {{ t('panel.eventForm.createLead') }}
      </p>
    </header>

    <div class="mt-10">
      <PanelEventForm
        mode="create"
        cancel-to="/panel/events"
        @success="onSuccess"
      />
    </div>
  </div>
</template>
