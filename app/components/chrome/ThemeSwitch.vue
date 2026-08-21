<script setup lang="ts">
const { t } = useI18n()
const { theme, toggleTheme } = useTheme()

const nextLabel = computed(() => (
  theme.value === 'light' ? t('chrome.themeDark') : t('chrome.themeLight')
))
</script>

<template>
  <button
    type="button"
    class="inline-flex size-9 items-center justify-center rounded-sm text-ink-muted transition-colors hover:bg-parchment-deep/70 hover:text-ink"
    :aria-label="nextLabel"
    :title="nextLabel"
    @click="toggleTheme"
  >
    <svg
      v-if="theme === 'light'"
      viewBox="0 0 24 24"
      class="size-4"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      aria-hidden="true"
    >
      <path stroke-linecap="round" d="M12 3v1.6M12 19.4V21M4.6 4.6l1.1 1.1M18.3 18.3l1.1 1.1M3 12h1.6M19.4 12H21M4.6 19.4l1.1-1.1M18.3 5.7l1.1-1.1" />
      <circle cx="12" cy="12" r="3.4" />
    </svg>
    <svg
      v-else
      viewBox="0 0 24 24"
      class="size-4"
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      aria-hidden="true"
    >
      <path stroke-linecap="round" stroke-linejoin="round" d="M16.8 13.2A6.2 6.2 0 0 1 10.8 7 6.4 6.4 0 1 0 16.8 13.2Z" />
    </svg>
  </button>
</template>
