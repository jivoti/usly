<script setup lang="ts">
import { isAdminRole } from '#shared/utils/permissions'

definePageMeta({
  layout: 'auth',
  middleware: 'guest',
})

const { login } = useAuth()
const email = ref('')
const password = ref('')
const errorMessage = ref('')
const pending = ref(false)

async function onSubmit() {
  errorMessage.value = ''
  pending.value = true

  try {
    const actor = await login(email.value, password.value)
    await navigateTo(isAdminRole(actor.roles) ? '/admin' : '/app')
  } catch (error) {
    errorMessage.value = getApiErrorMessage(error, 'ورود ناموفق بود.')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div>
    <h1 class="font-display text-3xl">ورود میزبان</h1>
    <p class="mt-2 text-sm text-ink-muted">به پنل رویدادهای خود بازگردید.</p>
    <form class="mt-8 space-y-4" @submit.prevent="onSubmit">
      <UiAppField label="ایمیل">
        <input
          v-model="email"
          type="email"
          required
          class="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm outline-none focus:border-gold"
        >
      </UiAppField>
      <UiAppField label="رمز عبور">
        <input
          v-model="password"
          type="password"
          required
          minlength="8"
          class="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm outline-none focus:border-gold"
        >
      </UiAppField>
      <p v-if="errorMessage" class="text-sm text-burgundy">{{ errorMessage }}</p>
      <UiAppButton type="submit" block :disabled="pending">
        {{ pending ? 'در حال ورود...' : 'ورود' }}
      </UiAppButton>
    </form>
    <p class="mt-6 text-center text-sm text-ink-muted">
      حساب ندارید؟
      <NuxtLink to="/register" class="text-burgundy">ثبت‌نام</NuxtLink>
    </p>
  </div>
</template>
