<script setup lang="ts">
import type { EventDetail, EventTypeSummary, EventWriteResult } from '#shared/types/api'
import { splitEventDateTime } from '#shared/utils/event-datetime'

const props = withDefaults(defineProps<{
  mode: 'create' | 'edit'
  eventId?: string
  initial?: EventDetail | null
  cancelTo?: string
}>(), {
  eventId: undefined,
  initial: null,
  cancelTo: '/panel/events',
})

const emit = defineEmits<{
  success: [result: EventWriteResult]
}>()

const { t } = useI18n()
const catalog = useCatalogLabel()
const toMessage = useApiError()

const { data: typesData, pending: typesPending } = await useFetch<{ data: EventTypeSummary[] }>('/api/v1/event-types')
const types = computed(() => typesData.value?.data ?? [])

const title = ref('')
const typeId = ref('')
const description = ref('')
const date = ref('')
const startTime = ref('')
const endTime = ref('')
const venueName = ref('')
const venueAddress = ref('')

const fieldErrors = reactive<Record<string, string>>({})
const formError = ref('')
const pending = ref(false)
const successMessage = ref('')

function clearErrors() {
  for (const key of Object.keys(fieldErrors)) {
    delete fieldErrors[key]
  }
  formError.value = ''
}

function applyInitial(detail: EventDetail | null | undefined) {
  if (!detail) {
    return
  }

  title.value = detail.title
  typeId.value = types.value.find((item) => item.slug === detail.type.slug)?.id
    ?? types.value[0]?.id
    ?? ''
  description.value = detail.description ?? ''
  venueName.value = detail.venueName ?? ''
  venueAddress.value = detail.venueAddress ?? ''

  const start = splitEventDateTime(detail.scheduledAt)
  date.value = start?.date ?? ''
  startTime.value = detail.hasStartTime && start?.time ? start.time : ''

  const end = splitEventDateTime(detail.endsAt)
  endTime.value = end?.time ?? ''
}

watch(types, (value) => {
  if (!typeId.value && value[0]) {
    typeId.value = value[0].id
  }

  if (props.initial && value.length > 0) {
    const match = value.find((item) => item.slug === props.initial?.type.slug)
    if (match) {
      typeId.value = match.id
    }
  }
}, { immediate: true })

watch(() => props.initial, (value) => {
  applyInitial(value)
}, { immediate: true })

function validate(): boolean {
  clearErrors()
  let ok = true

  if (title.value.trim().length < 2) {
    fieldErrors.title = t('panel.eventForm.errors.titleRequired')
    ok = false
  }

  if (!typeId.value) {
    fieldErrors.typeId = t('panel.eventForm.errors.typeRequired')
    ok = false
  }

  if (!date.value) {
    fieldErrors.date = t('panel.eventForm.errors.dateRequired')
    ok = false
  }

  if (endTime.value && !startTime.value) {
    fieldErrors.endTime = t('panel.eventForm.errors.endRequiresStart')
    ok = false
  }

  if (startTime.value && endTime.value && endTime.value < startTime.value) {
    fieldErrors.endTime = t('panel.eventForm.errors.endBeforeStart')
    ok = false
  }

  return ok
}

function payload() {
  return {
    title: title.value.trim(),
    typeId: typeId.value,
    description: description.value.trim() || null,
    date: date.value,
    startTime: startTime.value || null,
    endTime: endTime.value || null,
    venueName: venueName.value.trim() || null,
    venueAddress: venueAddress.value.trim() || null,
  }
}

async function onSubmit() {
  if (pending.value) {
    return
  }

  successMessage.value = ''

  if (!validate()) {
    formError.value = t('panel.eventForm.formInvalid')
    return
  }

  pending.value = true
  formError.value = ''

  try {
    const body = payload()

    if (props.mode === 'create') {
      const created = await api<EventWriteResult>('/api/v1/events', {
        method: 'POST',
        body,
      })
      successMessage.value = t('panel.eventForm.createSuccess')
      emit('success', created)
    } else {
      if (!props.eventId) {
        throw new Error('Missing event id')
      }

      const updated = await api<EventWriteResult>(`/api/v1/events/${props.eventId}`, {
        method: 'PATCH',
        body,
      })
      successMessage.value = t('panel.eventForm.updateSuccess')
      emit('success', updated)
    }
  } catch (error) {
    formError.value = toMessage(
      error,
      props.mode === 'create' ? 'panel.createFailed' : 'panel.eventForm.updateFailed',
    )
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <form class="space-y-10" novalidate @submit.prevent="onSubmit">
    <section aria-labelledby="event-basic-heading" class="space-y-4">
      <div>
        <h2 id="event-basic-heading" class="font-display text-xl text-foreground">
          {{ t('panel.eventForm.sections.basic') }}
        </h2>

        <p class="mt-1 text-sm text-foreground-muted">
          {{ t('panel.eventForm.sections.basicHint') }}
        </p>
      </div>

      <UiAppField
        :label="t('panel.eventForm.name')"
        :error="fieldErrors.title"
        required
      >
        <template #default="{ id, describedBy, invalid, required }">
          <UiAppInput
            :id="id"
            v-model="title"
            :required="required"
            :invalid="invalid"
            :described-by="describedBy"
            :placeholder="t('panel.eventForm.namePlaceholder')"
            autocomplete="off"
            maxlength="160"
          />
        </template>
      </UiAppField>

      <UiAppField
        :label="t('panel.eventForm.type')"
        :error="fieldErrors.typeId"
        :hint="t('panel.eventForm.typeHint')"
        required
      >
        <template #default="{ id, describedBy, invalid, required }">
          <UiAppSelect
            :id="id"
            v-model="typeId"
            :required="required"
            :invalid="invalid"
            :described-by="describedBy"
            :disabled="typesPending || types.length === 0"
          >
            <option disabled value="">
              {{ t('panel.eventForm.typePlaceholder') }}
            </option>

            <option v-for="item in types" :key="item.id" :value="item.id">
              {{ catalog.eventType(item.slug, item.name) }}
            </option>
          </UiAppSelect>
        </template>
      </UiAppField>

      <UiAppField
        :label="t('panel.eventForm.description')"
        :hint="t('panel.eventForm.descriptionHint')"
      >
        <template #default="{ id, describedBy }">
          <UiAppTextarea
            :id="id"
            v-model="description"
            :described-by="describedBy"
            :placeholder="t('panel.eventForm.descriptionPlaceholder')"
            rows="4"
            maxlength="2000"
          />
        </template>
      </UiAppField>
    </section>

    <section aria-labelledby="event-datetime-heading" class="space-y-4">
      <div>
        <h2 id="event-datetime-heading" class="font-display text-xl text-foreground">
          {{ t('panel.eventForm.sections.datetime') }}
        </h2>

        <p class="mt-1 text-sm text-foreground-muted">
          {{ t('panel.eventForm.sections.datetimeHint') }}
        </p>
      </div>

      <UiAppField
        :label="t('panel.eventForm.date')"
        :error="fieldErrors.date"
        required
      >
        <template #default="{ id, describedBy, invalid, required }">
          <UiAppInput
            :id="id"
            v-model="date"
            type="date"
            :required="required"
            :invalid="invalid"
            :described-by="describedBy"
          />
        </template>
      </UiAppField>

      <div class="grid gap-4 sm:grid-cols-2">
        <UiAppField
          :label="t('panel.eventForm.startTime')"
          :hint="t('panel.eventForm.startTimeHint')"
        >
          <template #default="{ id, describedBy }">
            <UiAppInput
              :id="id"
              v-model="startTime"
              type="time"
              :described-by="describedBy"
            />
          </template>
        </UiAppField>

        <UiAppField
          :label="t('panel.eventForm.endTime')"
          :error="fieldErrors.endTime"
          :hint="t('panel.eventForm.endTimeHint')"
        >
          <template #default="{ id, describedBy, invalid }">
            <UiAppInput
              :id="id"
              v-model="endTime"
              type="time"
              :invalid="invalid"
              :described-by="describedBy"
            />
          </template>
        </UiAppField>
      </div>
    </section>

    <section aria-labelledby="event-location-heading" class="space-y-4">
      <div>
        <h2 id="event-location-heading" class="font-display text-xl text-foreground">
          {{ t('panel.eventForm.sections.location') }}
        </h2>

        <p class="mt-1 text-sm text-foreground-muted">
          {{ t('panel.eventForm.sections.locationHint') }}
        </p>
      </div>

      <UiAppField :label="t('panel.eventForm.venueName')">
        <template #default="{ id, describedBy }">
          <UiAppInput
            :id="id"
            v-model="venueName"
            :described-by="describedBy"
            :placeholder="t('panel.eventForm.venueNamePlaceholder')"
            maxlength="160"
          />
        </template>
      </UiAppField>

      <UiAppField :label="t('panel.eventForm.venueAddress')">
        <template #default="{ id, describedBy }">
          <UiAppTextarea
            :id="id"
            v-model="venueAddress"
            :described-by="describedBy"
            :placeholder="t('panel.eventForm.venueAddressPlaceholder')"
            rows="3"
            maxlength="300"
          />
        </template>
      </UiAppField>
    </section>

    <UiAppAlert v-if="successMessage" tone="success" role="status">
      {{ successMessage }}
    </UiAppAlert>

    <UiAppAlert v-if="formError" tone="danger" role="alert">
      {{ formError }}
    </UiAppAlert>

    <div class="flex flex-wrap gap-3 border-t border-border pt-6">
      <UiAppButton type="submit" :loading="pending" :disabled="typesPending">
        {{
          pending
            ? t('panel.eventForm.saving')
            : mode === 'create'
              ? t('panel.eventForm.createSubmit')
              : t('panel.eventForm.updateSubmit')
        }}
      </UiAppButton>

      <UiAppButton :to="cancelTo" variant="ghost" :disabled="pending">
        {{ t('panel.cancel') }}
      </UiAppButton>
    </div>
  </form>
</template>
