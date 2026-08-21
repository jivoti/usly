<script setup lang="ts">
definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

const { user } = useAuth()
</script>

<template>
  <div>
    <p class="text-xs tracking-[0.3em] text-gold">ADMIN</p>
    <h1 class="mt-2 font-display text-4xl">پنل مدیریت</h1>
    <p class="mt-3 max-w-xl text-sm leading-8 text-ink-muted">
      تفکیک سطح دسترسی از همین‌جا رشد می‌کند: کاربران، نقش‌ها، طرح‌ها و نظارت روی رویدادها.
      نقش فعلی شما:
      <span class="text-ink">{{ user?.roles.join('، ') }}</span>
    </p>

    <div class="mt-10 grid gap-4 md:grid-cols-3">
      <article class="paper-panel px-5 py-6">
        <h2 class="font-display text-2xl">کاربران</h2>
        <p class="mt-2 text-sm text-ink-muted">به‌زودی: جستجو، تعلیق، ارتقای نقش.</p>
      </article>
      <article class="paper-panel px-5 py-6">
        <h2 class="font-display text-2xl">نقش‌ها</h2>
        <p class="mt-2 text-sm text-ink-muted">مجوزها از قبل در پایگاه داده نشسته است.</p>
      </article>
      <article class="paper-panel px-5 py-6">
        <h2 class="font-display text-2xl">طرح‌ها</h2>
        <p class="mt-2 text-sm text-ink-muted">رایگان و ویژه آماده است؛ پرداخت بعداً وصل می‌شود.</p>
      </article>
    </div>
  </div>
</template>
