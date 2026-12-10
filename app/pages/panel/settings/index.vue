<script setup lang="ts">
definePageMeta({
  layout: 'panel',
  middleware: 'auth',
})

const { t } = useI18n()
const { user } = useAuth()
const catalog = useCatalogLabel()
</script>

<template>
  <div>
    <header>
      <p class="text-xs tracking-[0.2em] text-accent">{{ t('panel.settings.kicker') }}</p>

      <h1 class="mt-2 font-display text-3xl sm:text-4xl">{{ t('panel.settings.title') }}</h1>

      <p class="mt-3 max-w-2xl text-sm leading-7 text-foreground-muted">
        {{ t('panel.settings.lead') }}
      </p>
    </header>

    <section class="mt-10 max-w-xl space-y-6" aria-labelledby="account-heading">
      <h2 id="account-heading" class="font-display text-xl">
        {{ t('panel.settings.accountTitle') }}
      </h2>

      <dl class="grid gap-4 text-sm">
        <div>
          <dt class="text-foreground-muted">{{ t('auth.name') }}</dt>

          <dd class="mt-1 text-foreground">{{ user?.name }}</dd>
        </div>

        <div>
          <dt class="text-foreground-muted">{{ t('auth.email') }}</dt>

          <dd class="mt-1 text-foreground">{{ user?.email }}</dd>
        </div>

        <div>
          <dt class="text-foreground-muted">{{ t('panel.currentPlan') }}</dt>

          <dd class="mt-1 text-foreground">
            {{ user ? catalog.plan(user.plan.slug, user.plan.name) : '' }}
          </dd>
        </div>
      </dl>

      <UiAppAlert tone="info">
        {{ t('panel.settings.comingNote') }}
      </UiAppAlert>
    </section>
  </div>
</template>
