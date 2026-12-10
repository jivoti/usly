<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <section class="paper-panel p-2 sm:p-4" :aria-label="t('panel.eventNav.guests')">
    <UiAppEmptyState
      :title="t('panel.placeholders.guestsTitle')"
      :description="t('panel.placeholders.guestsBody')"
    />
  </section>
</template>
