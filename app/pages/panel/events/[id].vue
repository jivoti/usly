<script setup lang="ts">
definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})

const { t } = useI18n()
const route = useRoute()
</script>

<template>
  <div>
    <p class="text-xs tracking-[0.3em] text-gold">{{ t('panel.workspaceKicker') }}</p>
    <h1 class="mt-2 font-display text-4xl">{{ t('panel.workspaceTitle') }}</h1>
    <p class="mt-3 max-w-xl text-sm leading-8 text-ink-muted">
      {{ t('panel.workspaceBody', { id: route.params.id }) }}
      <br>
      {{ t('panel.workspaceHint') }}
    </p>
    <UiAppButton class="mt-8" to="/panel/events" variant="outline">{{ t('panel.backToList') }}</UiAppButton>
  </div>
</template>
