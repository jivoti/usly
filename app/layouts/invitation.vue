<template>
  <div class="invite-shell flex min-h-screen flex-col items-center px-4 py-8 sm:py-12">
    <div class="mb-6 flex w-full max-w-2xl items-center justify-end gap-1">
      <ChromeLocaleSwitch />
    </div>

    <div class="relative w-full max-w-2xl">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.invite-shell {
  background:
    radial-gradient(ellipse 80% 50% at 50% -10%, color-mix(in srgb, var(--usly-color-surface) 70%, transparent), transparent),
    var(--usly-color-bg);
}
</style>
