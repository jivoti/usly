<template>
  <div class="flex min-h-screen items-center justify-center px-4 py-10">
    <div class="w-full max-w-md">
      <div class="mb-8 flex items-center justify-between">
        <BrandUslyLogo />
        <div class="flex items-center">
          <ChromeLocaleSwitch />
          <ChromeThemeSwitch />
        </div>
      </div>
      <div class="paper-panel relative px-6 py-8 sm:px-8">
        <OrnamentCornerFrame />
        <slot />
      </div>
    </div>
  </div>
</template>
