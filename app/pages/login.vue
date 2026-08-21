<script setup lang="ts">
import { isAdminRole } from '#shared/utils/permissions'

definePageMeta({
  layout: 'auth',
  middleware: 'guest',
})

const { t } = useI18n()
const { login } = useAuth()
const localePath = useLocalePath()
const toMessage = useApiError()
const email = ref('')
const password = ref('')
const errorMessage = ref('')
const pending = ref(false)

async function onSubmit() {
  errorMessage.value = ''
  pending.value = true

  try {
    const actor = await login(email.value, password.value)
    await navigateTo(localePath(isAdminRole(actor.roles) ? '/admin' : '/panel'))
  } catch (error) {
    errorMessage.value = toMessage(error, 'auth.loginFailed')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div>
    <h1 class="font-display text-3xl">{{ t('auth.loginTitle') }}</h1>
    <p class="mt-2 text-sm text-ink-muted">{{ t('auth.loginSubtitle') }}</p>
    <form class="mt-8 space-y-4" @submit.prevent="onSubmit">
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
        {{ pending ? t('auth.loginPending') : t('auth.loginSubmit') }}
      </UiAppButton>
    </form>
    <p class="mt-6 text-center text-sm text-ink-muted">
      {{ t('auth.noAccount') }}
      <NuxtLink :to="localePath('/register')" class="text-burgundy">{{ t('auth.registerLink') }}</NuxtLink>
    </p>
  </div>
</template>
