<script setup lang="ts">
import { EVENT_TYPE_CATALOG } from '#shared/utils/event-catalog'

const { t } = useI18n()

useSeoMeta({
  title: () => t('seo.homeTitle'),
  description: () => t('seo.homeDescription'),
})

const steps = ['define', 'shape', 'send'] as const
const occasions = EVENT_TYPE_CATALOG.map((item) => item.slug)
</script>

<template>
  <div>
    <section class="mx-auto max-w-6xl px-5 pb-20 pt-16 sm:pt-24">
      <div class="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p class="text-xs tracking-[0.35em] text-gold">{{ t('home.kicker') }}</p>
          <h1 class="mt-4 font-display text-5xl leading-tight text-ink sm:text-7xl">
            {{ t('home.heroLead') }}
            <span class="text-burgundy">{{ t('home.heroAccent') }}</span>
          </h1>
          <OrnamentGoldRule class="my-8 max-w-56" />
          <p class="max-w-xl text-lg leading-9 text-ink-soft">
            {{ t('home.heroBody') }}
          </p>
          <div class="mt-10 flex flex-wrap gap-3">
            <UiAppButton to="/register">{{ t('home.ctaCreate') }}</UiAppButton>
            <UiAppButton to="/login" variant="outline">{{ t('home.ctaHostLogin') }}</UiAppButton>
          </div>
        </div>

        <div class="relative paper-panel px-8 py-12">
          <OrnamentCornerFrame />
          <p class="font-display text-2xl text-ink">{{ t('home.cardEyebrow') }}</p>
          <p class="mt-2 text-sm tracking-[0.25em] text-gold">{{ t('home.cardMeta') }}</p>
          <OrnamentGoldRule class="my-6" />
          <p class="font-display text-4xl leading-snug text-burgundy">
            {{ t('home.cardQuote') }}
          </p>
          <p class="mt-6 text-sm leading-8 text-ink-muted">
            {{ t('home.cardNote') }}
          </p>
        </div>
      </div>
    </section>

    <section id="how" class="border-y border-line bg-ivory/50 py-20">
      <div class="mx-auto max-w-6xl px-5">
        <p class="text-xs tracking-[0.3em] text-gold">{{ t('home.howKicker') }}</p>
        <h2 class="mt-3 font-display text-4xl">{{ t('home.howTitle') }}</h2>
        <div class="mt-12 grid gap-8 md:grid-cols-3">
          <article
            v-for="step in steps"
            :key="step"
            class="border-t border-gold/40 pt-6"
          >
            <p class="font-display text-3xl text-gold">{{ t(`home.steps.${step}.index`) }}</p>
            <h3 class="mt-4 font-display text-2xl">{{ t(`home.steps.${step}.title`) }}</h3>
            <p class="mt-3 text-sm leading-8 text-ink-muted">{{ t(`home.steps.${step}.text`) }}</p>
          </article>
        </div>
      </div>
    </section>

    <section id="types" class="mx-auto max-w-6xl px-5 py-20">
      <div class="flex items-end justify-between gap-6">
        <div>
          <p class="text-xs tracking-[0.3em] text-gold">{{ t('home.typesKicker') }}</p>
          <h2 class="mt-3 font-display text-4xl">{{ t('home.typesTitle') }}</h2>
        </div>
      </div>
      <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <article
          v-for="item in occasions"
          :key="item"
          class="paper-panel px-5 py-8"
        >
          <h3 class="font-display text-2xl">{{ t(`catalog.eventTypes.${item}`) }}</h3>
          <p class="mt-2 text-sm text-ink-muted">{{ t(`home.occasions.${item}.note`) }}</p>
        </article>
      </div>
    </section>

    <section id="invite" class="border-t border-line bg-inverse py-20 text-on-inverse">
      <div class="mx-auto max-w-4xl px-5 text-center">
        <p class="text-xs tracking-[0.35em] text-gold">{{ t('home.inviteKicker') }}</p>
        <h2 class="mt-4 font-display text-4xl sm:text-5xl">
          {{ t('home.inviteTitle') }}
        </h2>
        <OrnamentGoldRule class="mx-auto my-8 max-w-48" />
        <p class="mx-auto max-w-2xl text-base leading-9 text-on-inverse/80">
          {{ t('home.inviteBody') }}
        </p>
        <UiAppButton class="mt-10" variant="gold" to="/register">
          {{ t('home.inviteCta') }}
        </UiAppButton>
      </div>
    </section>
  </div>
</template>
