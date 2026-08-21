<template>
  <div class="grid min-h-screen grid-cols-1 md:grid-cols-[240px_1fr]">
    <PanelAppSidebar variant="admin" />
    <div class="min-h-screen bg-parchment">
      <div class="mx-auto max-w-5xl px-5 py-8">
        <slot />
      </div>
    </div>
  </div>
</template>
