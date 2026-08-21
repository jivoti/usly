<script setup lang="ts">
import type { EventTypeSummary } from '#shared/types/api'

definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})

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
    await navigateTo(`/app/events/${created.id}`)
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error, 'ساخت رویداد ناموفق بود.')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="max-w-xl">
    <p class="text-xs tracking-[0.3em] text-gold">NEW EVENT</p>
    <h1 class="mt-2 font-display text-4xl">رویداد تازه</h1>
    <p class="mt-3 text-sm leading-8 text-ink-muted">
      نوع رویداد، ماژول‌های پیش‌فرض را مشخص می‌کند. جزئیات اختصاصی را بعداً روی همین رویداد می‌چینیم.
    </p>

    <form class="mt-8 space-y-4" @submit.prevent="onSubmit">
      <UiAppField label="عنوان">
        <input
          v-model="title"
          required
          minlength="2"
          class="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm outline-none focus:border-gold"
        >
      </UiAppField>
      <UiAppField label="نوع رویداد">
        <select
          v-model="typeId"
          required
          class="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm outline-none focus:border-gold"
        >
          <option v-for="item in types" :key="item.id" :value="item.id">
            {{ item.name }}
          </option>
        </select>
      </UiAppField>
      <UiAppField label="تاریخ (اختیاری)">
        <input
          v-model="scheduledAt"
          type="datetime-local"
          class="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm outline-none focus:border-gold"
        >
      </UiAppField>
      <p v-if="errorMessage" class="text-sm text-burgundy">{{ errorMessage }}</p>
      <div class="flex gap-3">
        <UiAppButton type="submit" :disabled="pending">
          {{ pending ? 'در حال ثبت...' : 'ایجاد' }}
        </UiAppButton>
        <UiAppButton to="/app/events" variant="ghost">انصراف</UiAppButton>
      </div>
    </form>
  </div>
</template>
