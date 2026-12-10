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
      <UiAppField :label="t('auth.name')" required>
        <template #default="{ id, describedBy, required }">
          <UiAppInput
            :id="id"
            v-model="name"
            :required="required"
            :described-by="describedBy"
            minlength="2"
            autocomplete="name"
          />
        </template>
      </UiAppField>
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
            autocomplete="new-password"
          />
        </template>
      </UiAppField>
      <UiAppAlert v-if="errorMessage" tone="danger" role="alert">
        {{ errorMessage }}
      </UiAppAlert>
      <UiAppButton type="submit" block :loading="pending">
        {{ pending ? t('auth.registerPending') : t('auth.registerSubmit') }}
      </UiAppButton>
    </form>
    <p class="mt-6 text-center text-sm text-ink-muted">
      {{ t('auth.hasAccount') }}
      <NuxtLink :to="localePath('/login')" class="text-burgundy">{{ t('auth.loginLink') }}</NuxtLink>
    </p>
  </div>
</template>
