<script setup lang="ts">
import { isAdminRole } from '#shared/utils/permissions'

const { t } = useI18n()
const { user, loaded, refresh } = useAuth()

if (!loaded.value) {
  await refresh()
}
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-line/80 bg-parchment/85 backdrop-blur-md">
    <div class="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4">
      <BrandUslyLogo />
      <nav class="hidden items-center gap-7 text-sm text-ink-soft md:flex">
        <a href="#how" class="hover:text-burgundy">{{ t('nav.how') }}</a>
        <a href="#types" class="hover:text-burgundy">{{ t('nav.types') }}</a>
        <a href="#invite" class="hover:text-burgundy">{{ t('nav.invite') }}</a>
      </nav>
      <div class="flex items-center gap-1 sm:gap-2">
        <ChromeLocaleSwitch />
        <ChromeThemeSwitch />
        <UiAppButton
          v-if="user"
          variant="outline"
          :to="isAdminRole(user.roles) ? '/admin' : '/app'"
        >
          {{ t('nav.myPanel') }}
        </UiAppButton>
        <template v-else>
          <UiAppButton to="/login" variant="ghost">{{ t('nav.login') }}</UiAppButton>
          <UiAppButton to="/register">{{ t('nav.start') }}</UiAppButton>
        </template>
      </div>
    </div>
  </header>
</template>
