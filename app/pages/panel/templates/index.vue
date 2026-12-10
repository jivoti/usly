<script setup lang="ts">
definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})

const { t } = useI18n()
</script>

<template>
  <div>
    <header>
      <p class="text-xs tracking-[0.2em] text-accent">{{ t('panel.templates.kicker') }}</p>

      <h1 class="mt-2 font-display text-3xl sm:text-4xl">{{ t('panel.templates.title') }}</h1>

      <p class="mt-3 max-w-2xl text-sm leading-7 text-foreground-muted">
        {{ t('panel.templates.lead') }}
      </p>
    </header>

    <section class="mt-10 paper-panel p-6 sm:p-10" aria-labelledby="templates-soon">
      <p class="text-xs font-medium uppercase tracking-[0.2em] text-accent">
        {{ t('panel.templates.badge') }}
      </p>

      <h2 id="templates-soon" class="mt-3 font-display text-2xl text-foreground sm:text-3xl">
        {{ t('panel.templates.soonTitle') }}
      </h2>

      <p class="mt-4 max-w-xl text-sm leading-7 text-foreground-secondary">
        {{ t('panel.templates.soonBody') }}
      </p>

      <ul class="mt-8 grid gap-4 text-sm text-foreground-secondary sm:grid-cols-3">
        <li class="border-s-2 border-border-strong ps-4">
          <p class="font-medium text-foreground">{{ t('panel.templates.points.stylesTitle') }}</p>

          <p class="mt-1 leading-6">{{ t('panel.templates.points.stylesBody') }}</p>
        </li>

        <li class="border-s-2 border-border-strong ps-4">
          <p class="font-medium text-foreground">{{ t('panel.templates.points.startTitle') }}</p>

          <p class="mt-1 leading-6">{{ t('panel.templates.points.startBody') }}</p>
        </li>

        <li class="border-s-2 border-border-strong ps-4">
          <p class="font-medium text-foreground">{{ t('panel.templates.points.brandTitle') }}</p>

          <p class="mt-1 leading-6">{{ t('panel.templates.points.brandBody') }}</p>
        </li>
      </ul>

      <div class="mt-8">
        <UiAppButton to="/panel/events/create" variant="outline">
          {{ t('panel.templates.ctaEvent') }}
        </UiAppButton>
      </div>
    </section>
  </div>
</template>
