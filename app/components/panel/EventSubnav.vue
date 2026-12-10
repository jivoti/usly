<script setup lang="ts">
const { t } = useI18n()
const { eventItems, eventSectionPath, isEventNavActive } = useHostNav()
</script>

<template>
  <nav
    class="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm"
    :aria-label="t('panel.eventNav.aria')"
  >
    <ul class="grid grid-cols-5">
      <li v-for="item in eventItems" :key="item.segment || 'overview'" class="min-w-0">
        <NuxtLink
          :to="eventSectionPath(item.segment)"
          class="flex min-h-11 items-center justify-center px-0.5 text-center text-[11px] leading-tight transition-colors sm:text-xs md:min-h-12 md:text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-focus-ring"
          :class="isEventNavActive(item.segment)
            ? 'border-b-2 border-primary font-medium text-primary'
            : 'border-b-2 border-transparent text-foreground-muted hover:text-foreground'"
          :aria-current="isEventNavActive(item.segment) ? 'page' : undefined"
        >
          <span class="w-full truncate">{{ t(item.labelKey) }}</span>
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
