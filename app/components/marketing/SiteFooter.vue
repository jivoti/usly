<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <footer class="border-t border-line bg-inverse text-on-inverse">
    <div class="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="font-display text-3xl text-gold-bright">{{ t('brand.name') }}</p>
        <p class="mt-2 max-w-sm text-sm leading-7 text-on-inverse/80">
          {{ t('footer.blurb') }}
        </p>
      </div>
      <p class="text-xs tracking-wide text-gold/80">
        © {{ new Date().getFullYear() }} {{ t('brand.name') }}
      </p>
    </div>
  </footer>
</template>
