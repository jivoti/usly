<script setup lang="ts">
const { isEventContext } = useHostNav()
</script>

<template>
  <div class="min-h-screen bg-background text-foreground md:grid md:grid-cols-[240px_1fr]">
    <PanelHostSidebar />

    <div class="flex min-h-screen min-w-0 flex-col pb-16 md:pb-0">
      <PanelHostTopBar />

      <PanelEventSubnav v-if="isEventContext" />

      <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-5 md:py-8">
        <slot />
      </main>
    </div>

    <PanelHostMobileTabs />
  </div>
</template>
