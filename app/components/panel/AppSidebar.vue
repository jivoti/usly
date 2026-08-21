<script setup lang="ts">
const route = useRoute()
const { user, logout } = useAuth()

const props = withDefaults(defineProps<{
  variant?: 'user' | 'admin'
}>(), {
  variant: 'user',
})

const userItems = [
  { to: '/app', label: 'داشبورد' },
  { to: '/app/events', label: 'رویدادها' },
]

const adminItems = [
  { to: '/admin', label: 'نمای کلی' },
]

const items = computed(() => (props.variant === 'admin' ? adminItems : userItems))

function isActive(path: string) {
  if (path === '/app' || path === '/admin') {
    return route.path === path
  }

  return route.path.startsWith(path)
}

async function onLogout() {
  await logout()
  await navigateTo('/')
}
</script>

<template>
  <aside class="flex h-full flex-col border-l border-line bg-ivory/80">
    <div class="px-5 py-6">
      <BrandUslyLogo compact />
      <p class="mt-2 text-[11px] tracking-[0.2em] text-ink-muted">
        {{ variant === 'admin' ? 'پنل مدیریت' : 'میزبان رویداد' }}
      </p>
    </div>
    <nav class="flex flex-1 flex-col gap-1 px-3">
      <NuxtLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="rounded-sm px-3 py-2.5 text-sm transition"
        :class="isActive(item.to) ? 'bg-burgundy text-ivory' : 'text-ink-soft hover:bg-parchment-deep/70'"
      >
        {{ item.label }}
      </NuxtLink>
    </nav>
    <div class="border-t border-line px-5 py-4">
      <p class="truncate text-sm">{{ user?.name }}</p>
      <p class="truncate text-xs text-ink-muted">{{ user?.plan.name }}</p>
      <button class="mt-3 text-xs text-burgundy hover:underline" type="button" @click="onLogout">
        خروج
      </button>
    </div>
  </aside>
</template>
