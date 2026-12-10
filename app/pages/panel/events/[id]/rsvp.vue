<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <section class="paper-panel p-2 sm:p-4" :aria-label="t('panel.eventNav.rsvp')">
    <UiAppEmptyState
      :title="t('panel.placeholders.rsvpTitle')"
      :description="t('panel.placeholders.rsvpBody')"
    />
  </section>
</template>
