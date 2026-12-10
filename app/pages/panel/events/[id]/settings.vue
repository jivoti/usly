<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <section class="paper-panel p-2 sm:p-4" :aria-label="t('panel.eventNav.settings')">
    <UiAppEmptyState
      :title="t('panel.placeholders.eventSettingsTitle')"
      :description="t('panel.placeholders.eventSettingsBody')"
    />
  </section>
</template>
