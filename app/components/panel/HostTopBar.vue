<script setup lang="ts">
const { t } = useI18n()
const { user, logout } = useAuth()
const localePath = useLocalePath()

async function onLogout() {
  await logout()
  await navigateTo(localePath('/'))
}
</script>

<template>
  <header class="flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3 md:hidden">
    <BrandUslyLogo compact />

    <div class="flex items-center gap-1">
      <ChromeLocaleSwitch />

      <ChromeThemeSwitch />

      <button
        class="ms-1 text-xs text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        type="button"
        :aria-label="t('panel.logout')"
        @click="onLogout"
      >
        {{ t('panel.logout') }}
      </button>
    </div>
  </header>

  <p class="sr-only">
    {{ user?.name }}
  </p>
</template>
