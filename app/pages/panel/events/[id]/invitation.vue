<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <section class="paper-panel p-2 sm:p-4" :aria-label="t('panel.eventNav.invitation')">
    <UiAppEmptyState
      :title="t('panel.placeholders.invitationTitle')"
      :description="t('panel.placeholders.invitationBody')"
    />
  </section>
</template>
