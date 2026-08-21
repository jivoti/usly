<script setup lang="ts">
definePageMeta({
  layout: 'auth',
  middleware: 'guest',
})

const { t } = useI18n()
const { register } = useAuth()
const localePath = useLocalePath()
const toMessage = useApiError()
const name = ref('')
const email = ref('')
const password = ref('')
const errorMessage = ref('')
const pending = ref(false)

async function onSubmit() {
  errorMessage.value = ''
  pending.value = true

  try {
    await register({
      name: name.value,
      email: email.value,
      password: password.value,
    })
    await navigateTo(localePath('/panel'))
  } catch (error) {
    errorMessage.value = toMessage(error, 'auth.registerFailed')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div>
    <h1 class="font-display text-3xl">{{ t('auth.registerTitle') }}</h1>
    <p class="mt-2 text-sm text-ink-muted">{{ t('auth.registerSubtitle') }}</p>
    <form class="mt-8 space-y-4" @submit.prevent="onSubmit">
      <UiAppField :label="t('auth.name')">
        <input
          v-model="name"
          required
          minlength="2"
          class="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm text-ink outline-none focus:border-gold"
        >
      </UiAppField>
      <UiAppField :label="t('auth.email')">
        <input
          v-model="email"
          type="email"
          required
          class="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm text-ink outline-none focus:border-gold"
        >
      </UiAppField>
      <UiAppField :label="t('auth.password')">
        <input
          v-model="password"
          type="password"
          required
          minlength="8"
          class="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm text-ink outline-none focus:border-gold"
        >
      </UiAppField>
      <p v-if="errorMessage" class="text-sm text-burgundy">{{ errorMessage }}</p>
      <UiAppButton type="submit" block :disabled="pending">
        {{ pending ? t('auth.registerPending') : t('auth.registerSubmit') }}
      </UiAppButton>
    </form>
    <p class="mt-6 text-center text-sm text-ink-muted">
      {{ t('auth.hasAccount') }}
      <NuxtLink :to="localePath('/login')" class="text-burgundy">{{ t('auth.loginLink') }}</NuxtLink>
    </p>
  </div>
</template>
