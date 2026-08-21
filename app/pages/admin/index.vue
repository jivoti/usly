<script setup lang="ts">
definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

const { t, locale } = useI18n()
const { user } = useAuth()

const rolesLabel = computed(() => {
  const joiner = locale.value === 'fa' ? '، ' : ', '
  return user.value?.roles.join(joiner) ?? ''
})
</script>

<template>
  <div>
    <p class="text-xs tracking-[0.3em] text-gold">{{ t('admin.kicker') }}</p>
    <h1 class="mt-2 font-display text-4xl">{{ t('admin.title') }}</h1>
    <p class="mt-3 max-w-xl text-sm leading-8 text-ink-muted">
      {{ t('admin.body') }}
      <span class="text-ink">{{ rolesLabel }}</span>
    </p>

    <div class="mt-10 grid gap-4 md:grid-cols-3">
      <article class="paper-panel px-5 py-6">
        <h2 class="font-display text-2xl">{{ t('admin.users') }}</h2>
        <p class="mt-2 text-sm text-ink-muted">{{ t('admin.usersHint') }}</p>
      </article>
      <article class="paper-panel px-5 py-6">
        <h2 class="font-display text-2xl">{{ t('admin.roles') }}</h2>
        <p class="mt-2 text-sm text-ink-muted">{{ t('admin.rolesHint') }}</p>
      </article>
      <article class="paper-panel px-5 py-6">
        <h2 class="font-display text-2xl">{{ t('admin.plans') }}</h2>
        <p class="mt-2 text-sm text-ink-muted">{{ t('admin.plansHint') }}</p>
      </article>
    </div>
  </div>
</template>
