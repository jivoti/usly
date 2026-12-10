<script setup lang="ts">
const { t } = useI18n()
const { user, logout, isAdmin } = useAuth()
const localePath = useLocalePath()
const catalog = useCatalogLabel()
const { hostItems, isHostNavActive } = useHostNav()

async function onLogout() {
  await logout()
  await navigateTo(localePath('/'))
}
</script>

<template>
  <aside
    class="hidden h-full flex-col border-e border-border bg-surface md:flex"
    aria-label="Host"
  >
    <div class="px-5 py-6">
      <BrandUslyLogo compact />

      <p class="mt-2 text-[11px] tracking-[0.2em] text-foreground-muted">
        {{ t('panel.host') }}
      </p>
    </div>

    <nav class="flex flex-1 flex-col gap-1 px-3" :aria-label="t('panel.nav.aria')">
      <NuxtLink
        v-for="item in hostItems"
        :key="item.to"
        :to="localePath(item.to)"
        class="rounded-control px-3 py-2.5 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        :class="isHostNavActive(item)
          ? 'bg-primary text-on-primary'
          : 'text-foreground-secondary hover:bg-surface-muted'"
        :aria-current="isHostNavActive(item) ? 'page' : undefined"
      >
        {{ t(item.labelKey) }}
      </NuxtLink>

      <div v-if="isAdmin" class="mt-4 border-t border-border pt-3">
        <NuxtLink
          :to="localePath('/admin')"
          class="rounded-control px-3 py-2.5 text-sm text-foreground-secondary transition-colors hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          {{ t('panel.openAdmin') }}
        </NuxtLink>
      </div>
    </nav>

    <div class="border-t border-border px-5 py-4">
      <p class="truncate text-sm text-foreground">{{ user?.name }}</p>

      <p class="truncate text-xs text-foreground-muted">
        {{ user ? catalog.plan(user.plan.slug, user.plan.name) : '' }}
      </p>

      <div class="mt-3 flex items-center justify-between gap-2">
        <button
          class="text-xs text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          type="button"
          @click="onLogout"
        >
          {{ t('panel.logout') }}
        </button>

        <div class="flex items-center">
          <ChromeLocaleSwitch />

          <ChromeThemeSwitch />
        </div>
      </div>
    </div>
  </aside>
</template>
