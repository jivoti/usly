<script setup lang="ts">
import type { EventSummary } from '#shared/types/api'

definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})

const { data, pending } = await useFetch<{ data: EventSummary[] }>('/api/v1/events')
const events = computed(() => data.value?.data ?? [])
</script>

<template>
  <div>
    <div class="flex items-end justify-between gap-4">
      <div>
        <p class="text-xs tracking-[0.3em] text-gold">EVENTS</p>
        <h1 class="mt-2 font-display text-4xl">رویدادها</h1>
      </div>
      <UiAppButton to="/app/events/create">رویداد تازه</UiAppButton>
    </div>

    <div v-if="pending" class="mt-10 text-sm text-ink-muted">در حال بارگذاری...</div>

    <div v-else-if="events.length === 0" class="mt-10 paper-panel px-6 py-12 text-center">
      <p class="font-display text-2xl">هنوز رویدادی ندارید</p>
      <p class="mt-2 text-sm text-ink-muted">با یک عنوان و نوع مناسبت شروع کنید.</p>
      <UiAppButton class="mt-6" to="/app/events/create">ساخت نخستین رویداد</UiAppButton>
    </div>

    <div v-else class="mt-8 grid gap-4">
      <NuxtLink
        v-for="item in events"
        :key="item.id"
        :to="`/app/events/${item.id}`"
        class="paper-panel flex items-center justify-between px-5 py-5 transition hover:border-gold/40"
      >
        <div>
          <h2 class="font-display text-2xl">{{ item.title }}</h2>
          <p class="mt-1 text-sm text-ink-muted">{{ item.type.name }} · {{ item.status }}</p>
        </div>
        <span class="text-xs text-gold">ادامه</span>
      </NuxtLink>
    </div>
  </div>
</template>
