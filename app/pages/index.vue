<script setup lang="ts">
useSeoMeta({
  title: 'Usly | دعوت‌نامه‌های آنلاین شکیل',
  description: 'رویداد بسازید، دعوت‌نامه بفرستید، مهمان‌ها را با روایتی رسمی و گرم همراه کنید.',
})

const steps = [
  {
    index: '۰۱',
    title: 'رویداد را تعریف کنید',
    text: 'عروسی، تولد، مهمانی یا هر مناسبت دیگری. هسته‌ی مشترک آماده است؛ جزئیات خاص همان رویداد را بعداً اضافه می‌کنید.',
  },
  {
    index: '۰۲',
    title: 'دعوت‌نامه را شکل دهید',
    text: 'پیام، زمان، مکان و ماژول‌هایی مثل تأیید حضور یا دفتر یادداشت. ظاهر آرام و رسمی می‌ماند.',
  },
  {
    index: '۰۳',
    title: 'لینک را بفرستید',
    text: 'مهمان با یک پیوند وارد می‌شود؛ بدون اپ اضافه، بدون شلوغی. فقط دعوت شما.',
  },
]

const types = [
  { name: 'عروسی', note: 'روایت دو نفر' },
  { name: 'نامزدی', note: 'شروع یک فصل' },
  { name: 'تولد', note: 'جشنی صمیمی' },
  { name: 'مهمانی', note: 'دورهمی خصوصی' },
]
</script>

<template>
  <div>
    <section class="mx-auto max-w-6xl px-5 pb-20 pt-16 sm:pt-24">
      <div class="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p class="text-xs tracking-[0.35em] text-gold">FANTASY CLASSIC</p>
          <h1 class="mt-4 font-display text-5xl leading-tight text-ink sm:text-7xl">
            هر دعوت،
            <span class="italic text-burgundy">یک روایت</span>
          </h1>
          <OrnamentGoldRule class="my-8 max-w-56" />
          <p class="max-w-xl text-lg leading-9 text-ink-soft">
            Usly برای میزبان‌هایی‌ست که می‌خواهند مهمانی، عروسی یا تولدشان
            با دعوت‌نامه‌ای آنلاین، شکیل و موقر دیده شود؛ نه خشک، نه کودکانه.
          </p>
          <div class="mt-10 flex flex-wrap gap-3">
            <UiAppButton to="/register">ساخت رویداد</UiAppButton>
            <UiAppButton to="/login" variant="outline">ورود میزبان</UiAppButton>
          </div>
        </div>

        <div class="relative paper-panel px-8 py-12">
          <OrnamentCornerFrame />
          <p class="font-display text-2xl text-ink">شما دعوتید</p>
          <p class="mt-2 text-sm tracking-[0.25em] text-gold">FRIDAY EVENING</p>
          <OrnamentGoldRule class="my-6" />
          <p class="font-display text-4xl leading-snug text-burgundy">
            شبِ ما، بدون شما کامل نیست.
          </p>
          <p class="mt-6 text-sm leading-8 text-ink-muted">
            زمان، نشانی و پاسخ حضور؛ همه در یک صفحه، به نام شما.
          </p>
        </div>
      </div>
    </section>

    <section id="how" class="border-y border-line bg-ivory/50 py-20">
      <div class="mx-auto max-w-6xl px-5">
        <p class="text-xs tracking-[0.3em] text-gold">HOW IT WORKS</p>
        <h2 class="mt-3 font-display text-4xl">سه قدم، تا دعوت کامل</h2>
        <div class="mt-12 grid gap-8 md:grid-cols-3">
          <article
            v-for="step in steps"
            :key="step.index"
            class="border-t border-gold/40 pt-6"
          >
            <p class="font-display text-3xl text-gold">{{ step.index }}</p>
            <h3 class="mt-4 font-display text-2xl">{{ step.title }}</h3>
            <p class="mt-3 text-sm leading-8 text-ink-muted">{{ step.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <section id="types" class="mx-auto max-w-6xl px-5 py-20">
      <div class="flex items-end justify-between gap-6">
        <div>
          <p class="text-xs tracking-[0.3em] text-gold">OCCASIONS</p>
          <h2 class="mt-3 font-display text-4xl">هر مناسبت، زبان خودش را دارد</h2>
        </div>
      </div>
      <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article
          v-for="item in types"
          :key="item.name"
          class="paper-panel px-5 py-8"
        >
          <h3 class="font-display text-2xl">{{ item.name }}</h3>
          <p class="mt-2 text-sm text-ink-muted">{{ item.note }}</p>
        </article>
      </div>
    </section>

    <section id="invite" class="border-t border-line bg-ink py-20 text-parchment">
      <div class="mx-auto max-w-4xl px-5 text-center">
        <p class="text-xs tracking-[0.35em] text-gold">THE INVITATION</p>
        <h2 class="mt-4 font-display text-4xl sm:text-5xl">
          لینکی که مثل کارت دعوت می‌ماند
        </h2>
        <OrnamentGoldRule class="mx-auto my-8 max-w-48" />
        <p class="mx-auto max-w-2xl text-base leading-9 text-parchment-deep">
          مهمان‌ها صفحه را باز می‌کنند و حس یک کارت دست‌ساز را می‌گیرند:
          تایپوگرافی آرام، جزئیات طلایی، و امکانات واقعی مثل تأیید حضور.
          شما میزبانید؛ Usly فقط ظرف روایت را می‌سازد.
        </p>
        <UiAppButton class="mt-10" variant="gold" to="/register">
          نخستین رویداد را بسازید
        </UiAppButton>
      </div>
    </section>
  </div>
</template>
