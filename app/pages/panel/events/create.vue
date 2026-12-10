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
    <p class="text-xs tracking-[0.2em] text-accent">{{ t('panel.createKicker') }}</p>

    <h1 class="mt-2 font-display text-4xl">{{ t('panel.createTitle') }}</h1>

    <p class="mt-3 text-sm leading-8 text-foreground-muted">
      {{ t('panel.createBody') }}
    </p>

    <form class="mt-8 space-y-4" @submit.prevent="onSubmit">
      <UiAppField :label="t('panel.title')" required>
        <template #default="{ id, describedBy, required }">
          <UiAppInput
            :id="id"
            v-model="title"
            :required="required"
            :described-by="describedBy"
            minlength="2"
          />
        </template>
      </UiAppField>

      <UiAppField :label="t('panel.eventType')" required>
        <template #default="{ id, describedBy, required }">
          <UiAppSelect
            :id="id"
            v-model="typeId"
            :required="required"
            :described-by="describedBy"
          >
            <option v-for="item in types" :key="item.id" :value="item.id">
              {{ catalog.eventType(item.slug, item.name) }}
            </option>
          </UiAppSelect>
        </template>
      </UiAppField>

      <UiAppField :label="t('panel.dateOptional')">
        <template #default="{ id, describedBy }">
          <UiAppInput
            :id="id"
            v-model="scheduledAt"
            type="datetime-local"
            :described-by="describedBy"
          />
        </template>
      </UiAppField>

      <UiAppAlert v-if="errorMessage" tone="danger" role="alert">
        {{ errorMessage }}
      </UiAppAlert>

      <div class="flex gap-3">
        <UiAppButton type="submit" :loading="pending">
          {{ pending ? t('panel.createPending') : t('panel.createSubmit') }}
        </UiAppButton>

        <UiAppButton to="/panel/events" variant="ghost">{{ t('panel.cancel') }}</UiAppButton>
      </div>
    </form>
  </div>
</template>
