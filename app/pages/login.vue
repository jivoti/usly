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
      <UiAppField :label="t('auth.email')" required>
        <template #default="{ id, describedBy, required }">
          <UiAppInput
            :id="id"
            v-model="email"
            type="email"
            :required="required"
            :described-by="describedBy"
            autocomplete="email"
          />
        </template>
      </UiAppField>
      <UiAppField :label="t('auth.password')" required>
        <template #default="{ id, describedBy, required }">
          <UiAppInput
            :id="id"
            v-model="password"
            type="password"
            :required="required"
            :described-by="describedBy"
            minlength="8"
            autocomplete="current-password"
          />
        </template>
      </UiAppField>
      <UiAppAlert v-if="errorMessage" tone="danger" role="alert">
        {{ errorMessage }}
      </UiAppAlert>
      <UiAppButton type="submit" block :loading="pending">
        {{ pending ? t('auth.loginPending') : t('auth.loginSubmit') }}
      </UiAppButton>
    </form>
    <p class="mt-6 text-center text-sm text-ink-muted">
      {{ t('auth.noAccount') }}
      <NuxtLink :to="localePath('/register')" class="text-burgundy">{{ t('auth.registerLink') }}</NuxtLink>
    </p>
  </div>
</template>
