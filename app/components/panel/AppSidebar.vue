<script setup lang="ts">
const route = useRoute()
const { t } = useI18n()
const { user, logout, isAdmin, isHost } = useAuth()
const localePath = useLocalePath()
const catalog = useCatalogLabel()

const props = withDefaults(defineProps<{
  variant?: 'user' | 'admin'
}>(), {
  variant: 'user',
})

const userItems = computed(() => [
  { to: '/panel', label: t('panel.dashboard') },
  { to: '/panel/events', label: t('panel.events') },
])

const adminItems = computed(() => [
  { to: '/admin', label: t('panel.overview') },
])

const items = computed(() => (props.variant === 'admin' ? adminItems.value : userItems.value))

function isActive(path: string) {
  const localized = localePath(path)
  if (path === '/panel' || path === '/admin') {
    return route.path === localized
  }

  return route.path.startsWith(localized)
}

async function onLogout() {
  await logout()
  await navigateTo(localePath('/'))
}
</script>

<template>
  <aside class="flex h-full flex-col border-e border-line bg-ivory/80">
    <div class="px-5 py-6">
      <BrandUslyLogo compact />
      <p class="mt-2 text-[11px] tracking-[0.2em] text-ink-muted">
        {{ variant === 'admin' ? t('panel.admin') : t('panel.host') }}
      </p>
    </div>
    <nav class="flex flex-1 flex-col gap-1 px-3">
      <NuxtLink
        v-for="item in items"
        :key="item.to"
        :to="localePath(item.to)"
        class="rounded-sm px-3 py-2.5 text-sm transition"
        :class="isActive(item.to) ? 'bg-burgundy text-on-accent' : 'text-ink-soft hover:bg-parchment-deep/70'"
      >
        {{ item.label }}
      </NuxtLink>
      <div v-if="isAdmin && isHost" class="mt-4 border-t border-line pt-3">
        <NuxtLink
          v-if="variant === 'user'"
          :to="localePath('/admin')"
          class="rounded-sm px-3 py-2.5 text-sm text-ink-soft transition hover:bg-parchment-deep/70"
        >
          {{ t('panel.openAdmin') }}
        </NuxtLink>
        <NuxtLink
          v-else
          :to="localePath('/panel')"
          class="rounded-sm px-3 py-2.5 text-sm text-ink-soft transition hover:bg-parchment-deep/70"
        >
          {{ t('panel.openHost') }}
        </NuxtLink>
      </div>
    </nav>
    <div class="border-t border-line px-5 py-4">
      <p class="truncate text-sm">{{ user?.name }}</p>
      <p class="truncate text-xs text-ink-muted">
        {{ user ? catalog.plan(user.plan.slug, user.plan.name) : '' }}
      </p>
      <div class="mt-3 flex items-center justify-between gap-2">
        <button class="text-xs text-burgundy hover:underline" type="button" @click="onLogout">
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
