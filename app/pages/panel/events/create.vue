<script setup lang="ts">
import type { EventTypeSummary } from '#shared/types/api'

definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})

const { t } = useI18n()
const localePath = useLocalePath()
const catalog = useCatalogLabel()
const toMessage = useApiError()
const { data } = await useFetch<{ data: EventTypeSummary[] }>('/api/v1/event-types')
const types = computed(() => data.value?.data ?? [])
const title = ref('')
const typeId = ref('')
const scheduledAt = ref('')
const errorMessage = ref('')
const pending = ref(false)

watch(types, (value) => {
  if (!typeId.value && value[0]) {
    typeId.value = value[0].id
  }
}, { immediate: true })

async function onSubmit() {
  errorMessage.value = ''
  pending.value = true

  try {
    const created = await api<{ id: string }>('/api/v1/events', {
      method: 'POST',
      body: {
        title: title.value,
        typeId: typeId.value,
        scheduledAt: scheduledAt.value ? new Date(scheduledAt.value).toISOString() : null,
      },
    })
    await navigateTo(localePath(`/panel/events/${created.id}`))
  } catch (error) {
    errorMessage.value = toMessage(error, 'panel.createFailed')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="max-w-xl">
    <p class="text-xs tracking-[0.3em] text-gold">{{ t('panel.createKicker') }}</p>
    <h1 class="mt-2 font-display text-4xl">{{ t('panel.createTitle') }}</h1>
    <p class="mt-3 text-sm leading-8 text-ink-muted">
      {{ t('panel.createBody') }}
    </p>

    <form class="mt-8 space-y-4" @submit.prevent="onSubmit">
      <UiAppField :label="t('panel.title')">
        <input
          v-model="title"
          required
          minlength="2"
          class="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm text-ink outline-none focus:border-gold"
        >
      </UiAppField>
      <UiAppField :label="t('panel.eventType')">
        <select
          v-model="typeId"
          required
          class="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm text-ink outline-none focus:border-gold"
        >
          <option v-for="item in types" :key="item.id" :value="item.id">
            {{ catalog.eventType(item.slug, item.name) }}
          </option>
        </select>
      </UiAppField>
      <UiAppField :label="t('panel.dateOptional')">
        <input
          v-model="scheduledAt"
          type="datetime-local"
          class="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm text-ink outline-none focus:border-gold"
        >
      </UiAppField>
      <p v-if="errorMessage" class="text-sm text-burgundy">{{ errorMessage }}</p>
      <div class="flex gap-3">
        <UiAppButton type="submit" :disabled="pending">
          {{ pending ? t('panel.createPending') : t('panel.createSubmit') }}
        </UiAppButton>
        <UiAppButton to="/panel/events" variant="ghost">{{ t('panel.cancel') }}</UiAppButton>
      </div>
    </form>
  </div>
</template>
