<template>
  <div class="flex min-h-screen flex-col items-center justify-center px-4 py-12">
    <div class="mb-6 flex w-full max-w-2xl items-center justify-end gap-1">
      <ChromeLocaleSwitch />
      <ChromeThemeSwitch />
    </div>
    <div class="relative w-full max-w-2xl paper-panel px-8 py-14 text-center sm:px-12">
      <OrnamentCornerFrame />
      <slot />
    </div>
  </div>
</template>
