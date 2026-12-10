<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
const { hostItems, isHostNavActive } = useHostNav()
</script>

<template>
  <nav
    class="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/95 backdrop-blur-sm md:hidden"
    :aria-label="t('panel.nav.aria')"
    style="padding-bottom: env(safe-area-inset-bottom, 0px)"
  >
    <ul class="grid grid-cols-4">
      <li v-for="item in hostItems" :key="item.to" class="min-w-0">
        <NuxtLink
          :to="localePath(item.to)"
          class="flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-center text-[11px] leading-tight transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring"
          :class="isHostNavActive(item)
            ? 'text-primary'
            : 'text-foreground-muted'"
          :aria-current="isHostNavActive(item) ? 'page' : undefined"
        >
          <span
            class="h-1 w-1 rounded-full"
            :class="isHostNavActive(item) ? 'bg-primary' : 'bg-transparent'"
            aria-hidden="true"
          />

          <span class="w-full truncate">{{ t(item.labelKey) }}</span>
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
