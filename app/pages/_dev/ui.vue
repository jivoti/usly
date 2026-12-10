<script setup lang="ts">
/**
 * Development-only Component Playground.
 * Excluded from production builds via nuxt `ignore` + runtime guard.
 */
definePageMeta({
  layout: false,
})

if (import.meta.prod) {
  throw createError({ statusCode: 404, statusMessage: 'Not Found' })
}

useSeoMeta({
  title: 'UI Playground — Usly Dev',
  robots: 'noindex, nofollow',
})

const { t, locale } = useI18n()
const isFa = computed(() => locale.value === 'fa')

const email = ref('')
const guestNote = ref('')
const eventType = ref('wedding')
const agree = ref(true)
const reminders = ref(true)
const rsvpFilter = ref('accepted')
const disabledEmail = ref('locked@usly.local')
const brokenAvatarSrc = ref('https://invalid.usly.local/missing-avatar.png')

const titleError = computed(() => (
  isFa.value ? 'عنوان رویداد الزامی است' : 'Event title is required'
))

/** Stable placeholder portrait for image avatar QA (public domain-style SVG). */
const avatarImageSrc = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect fill="#6b2d3c" width="96" height="96"/><circle cx="48" cy="38" r="18" fill="#f7f6f4"/><ellipse cx="48" cy="78" rx="28" ry="20" fill="#f7f6f4"/></svg>',
)
</script>

<template>
  <div class="min-h-screen bg-background text-foreground">
    <header class="sticky top-0 z-10 border-b border-border bg-surface/95 backdrop-blur-sm">
      <div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div class="min-w-0">
          <p class="text-caption tracking-[0.18em] text-accent uppercase">
            Phase 2 · Dev only
          </p>

          <h1 class="font-display text-h3 truncate">
            {{ isFa ? 'کتابخانهٔ UI' : 'UI Component Library' }}
          </h1>
        </div>

        <div class="flex items-center gap-2">
          <ChromeLocaleSwitch />

          <ChromeThemeSwitch />
        </div>
      </div>
    </header>

    <main class="mx-auto flex max-w-5xl flex-col gap-12 px-4 py-8 sm:px-6 sm:py-10">
      <!-- Realistic host strip -->
      <section class="space-y-4">
        <h2 class="font-display text-h3">
          {{ isFa ? 'نمونهٔ واقعی میزبان' : 'Realistic host strip' }}
        </h2>

        <UiAppCard>
          <template #header>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <UiAppAvatar
                  name="Sara Host"
                  size="md"
                />

                <div class="min-w-0">
                  <p class="truncate font-medium">
                    {{ isFa ? 'عروسی سارا و علی' : 'Sara & Ali Wedding' }}
                  </p>

                  <p class="text-caption text-foreground-muted">
                    {{ isFa ? '۱۲۸ مهمان · ۴۲ RSVP' : '128 guests · 42 RSVPs' }}
                  </p>
                </div>
              </div>

              <div class="flex flex-wrap gap-2">
                <UiAppBadge tone="success">
                  {{ isFa ? 'منتشر شده' : 'Published' }}
                </UiAppBadge>

                <UiAppBadge tone="warning">
                  {{ isFa ? 'نزدیک سقف طرح' : 'Near plan limit' }}
                </UiAppBadge>
              </div>
            </div>
          </template>

          <div class="flex flex-wrap gap-2">
            <UiAppButton size="sm">
              {{ isFa ? 'ویرایش دعوت‌نامه' : 'Edit invitation' }}
            </UiAppButton>

            <UiAppButton
              size="sm"
              variant="outline"
            >
              {{ isFa ? 'مدیریت مهمانان' : 'Manage guests' }}
            </UiAppButton>

            <UiAppButton
              size="sm"
              variant="ghost"
            >
              {{ isFa ? 'اشتراک لینک' : 'Share link' }}
            </UiAppButton>

            <UiAppButton
              size="sm"
              variant="danger"
            >
              {{ isFa ? 'بستن RSVP' : 'Close RSVP' }}
            </UiAppButton>
          </div>
        </UiAppCard>
      </section>

      <!-- Actions -->
      <section class="space-y-4">
        <h2 class="font-display text-h3">Actions</h2>

        <p class="text-sm text-foreground-muted">
          Primary action color is Wine. Bronze (`gold` compat) is marketing-only — not for SaaS chrome.
        </p>

        <div class="flex flex-wrap items-center gap-3">
          <UiAppButton>Primary</UiAppButton>

          <UiAppButton variant="secondary">Secondary</UiAppButton>

          <UiAppButton variant="outline">Outline</UiAppButton>

          <UiAppButton variant="ghost">Ghost</UiAppButton>

          <UiAppButton variant="danger">Danger</UiAppButton>

          <UiAppButton loading>
            Publishing…
          </UiAppButton>

          <UiAppButton disabled>
            Disabled
          </UiAppButton>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <UiAppButton size="sm">Small</UiAppButton>

          <UiAppButton size="md">Medium</UiAppButton>

          <UiAppButton size="lg">Large</UiAppButton>

          <UiAppButton>
            <template #leading>
              <span class="text-xs">＋</span>
            </template>
            New event
          </UiAppButton>

          <UiAppIconButton label="More actions">
            <span class="text-base leading-none">⋯</span>
          </UiAppIconButton>

          <UiAppIconButton
            label="Delete"
            variant="danger"
          >
            <span class="text-sm leading-none">⌫</span>
          </UiAppIconButton>

          <UiAppSpinner label="Loading guests" />
        </div>
      </section>

      <!-- Forms -->
      <section class="space-y-4">
        <h2 class="font-display text-h3">Form controls</h2>

        <div class="grid gap-4 md:grid-cols-2">
          <UiAppField
            :label="isFa ? 'ایمیل میزبان' : 'Host email'"
            :hint="isFa ? 'برای ورود و اعلان RSVP' : 'Used for login and RSVP alerts'"
            required
          >
            <template #default="{ id, describedBy, invalid, required }">
              <UiAppInput
                :id="id"
                v-model="email"
                type="email"
                :described-by="describedBy"
                :invalid="invalid"
                :required="required"
                placeholder="host@usly.local"
                autocomplete="email"
              />
            </template>
          </UiAppField>

          <UiAppField
            :label="isFa ? 'نوع رویداد' : 'Event type'"
            :error="titleError"
          >
            <template #default="{ id, describedBy, invalid }">
              <UiAppSelect
                :id="id"
                v-model="eventType"
                :described-by="describedBy"
                :invalid="invalid"
              >
                <option value="wedding">
                  {{ isFa ? 'عروسی' : 'Wedding' }}
                </option>

                <option value="birthday">
                  {{ isFa ? 'تولد' : 'Birthday' }}
                </option>

                <option value="gathering">
                  {{ isFa ? 'دورهمی' : 'Gathering' }}
                </option>
              </UiAppSelect>
            </template>
          </UiAppField>

          <div class="md:col-span-2">
            <UiAppField :label="isFa ? 'یادداشت مهمان' : 'Guest note'">
              <template #default="{ id, describedBy }">
                <UiAppTextarea
                  :id="id"
                  v-model="guestNote"
                  :described-by="describedBy"
                  :placeholder="isFa ? 'پیام اختیاری برای میزبان' : 'Optional message for the host'"
                  :rows="3"
                />
              </template>
            </UiAppField>
          </div>
        </div>

        <div class="flex flex-col gap-3">
          <UiAppCheckbox
            v-model="agree"
            :label="isFa ? 'شرایط میزبانی را می‌پذیرم' : 'I agree to host terms'"
            :hint="isFa ? 'قبل از انتشار لازم است' : 'Required before publishing'"
          />

          <UiAppSwitch
            v-model="reminders"
            :label="isFa ? 'یادآوری RSVP با ایمیل' : 'Email me RSVP updates'"
          />

          <UiAppRadioGroup
            v-model="rsvpFilter"
            :legend="isFa ? 'فیلتر RSVP' : 'RSVP filter'"
            name="rsvp-filter"
          >
            <UiAppRadio
              value="accepted"
              :label="isFa ? 'پذیرفته' : 'Accepted'"
            />

            <UiAppRadio
              value="pending"
              :label="isFa ? 'در انتظار' : 'Pending'"
            />

            <UiAppRadio
              value="declined"
              :label="isFa ? 'رد شده' : 'Declined'"
            />
          </UiAppRadioGroup>

          <UiAppField
            :label="isFa ? 'ایمیل قفل‌شده' : 'Locked email'"
            :hint="isFa ? 'نمونهٔ حالت غیرفعال' : 'Disabled control sample'"
          >
            <template #default="{ id, describedBy }">
              <UiAppInput
                :id="id"
                v-model="disabledEmail"
                :described-by="describedBy"
                disabled
              />
            </template>
          </UiAppField>

          <UiAppCheckbox
            :model-value="true"
            disabled
            :label="isFa ? 'گزینهٔ غیرفعال' : 'Disabled checkbox'"
          />

          <UiAppSwitch
            :model-value="false"
            disabled
            :label="isFa ? 'سوییچ غیرفعال' : 'Disabled switch'"
          />
        </div>
      </section>

      <!-- Feedback -->
      <section class="space-y-4">
        <h2 class="font-display text-h3">Feedback & status</h2>

        <div class="flex flex-wrap gap-2">
          <UiAppBadge>Draft</UiAppBadge>

          <UiAppBadge tone="success">Accepted · 36</UiAppBadge>

          <UiAppBadge tone="warning">Maybe · 8</UiAppBadge>

          <UiAppBadge tone="danger">Declined · 4</UiAppBadge>

          <UiAppBadge tone="info">Pending · 12</UiAppBadge>
        </div>

        <div class="grid gap-3">
          <UiAppAlert
            tone="success"
            :title="isFa ? 'دعوت‌نامه منتشر شد' : 'Invitation published'"
          >
            {{ isFa ? 'مهمان‌ها می‌توانند لینک عمومی را باز کنند.' : 'Guests can open the public link now.' }}
          </UiAppAlert>

          <UiAppAlert
            tone="warning"
            :title="isFa ? 'نزدیک سقف مهمان طرح' : 'Approaching guest limit'"
          >
            {{ isFa ? 'برای جمع‌آوری RSVP بیشتر طرح را ارتقا دهید.' : 'Upgrade to keep collecting RSVPs past your plan limit.' }}
          </UiAppAlert>

          <UiAppAlert
            tone="danger"
            role="alert"
            :title="isFa ? 'پرداخت ناموفق' : 'Payment failed'"
          >
            {{ isFa ? 'برای ادامهٔ انتشار، صورتحساب را تمدید کنید.' : 'Renew billing to restore publishing.' }}
          </UiAppAlert>

          <UiAppAlert
            tone="info"
            :title="isFa ? 'راهنما' : 'Tip'"
          >
            {{ isFa ? 'برنز فقط برای لحظات دعوت‌نامه است، نه اکشن‌های پنل.' : 'Bronze is for invitation moments, not dense panel actions.' }}
          </UiAppAlert>
        </div>

        <UiAppCard padding="none">
          <UiAppEmptyState
            :title="isFa ? 'هنوز رویدادی ندارید' : 'No events yet'"
            :description="isFa ? 'اولین دعوت‌نامه را بسازید تا RSVP جمع شود.' : 'Create your first invitation to start collecting RSVPs.'"
          >
            <template #action>
              <UiAppButton size="sm">
                {{ isFa ? 'ساخت رویداد' : 'Create event' }}
              </UiAppButton>
            </template>
          </UiAppEmptyState>
        </UiAppCard>

        <UiAppSkeletonGroup>
          <UiAppSkeleton
            height="2.75rem"
            width="45%"
          />

          <UiAppSkeletonText :lines="3" />

          <UiAppSkeleton height="3.5rem" />
        </UiAppSkeletonGroup>
      </section>

      <!-- Content -->
      <section class="space-y-4">
        <h2 class="font-display text-h3">Content & identity</h2>

        <div class="flex flex-wrap items-center gap-4">
          <UiAppAvatar
            :src="avatarImageSrc"
            alt="Sara Host"
            name="Sara Host"
            size="lg"
          />

          <UiAppAvatar
            name="Ali Guest"
            size="md"
          />

          <UiAppAvatar
            :src="brokenAvatarSrc"
            name="Fallback Host"
            size="md"
          />

          <UiAppAvatar size="sm" />
        </div>

        <UiAppCard elevated>
          <template #header>
            <p class="text-sm font-medium">
              {{ isFa ? 'خلاصهٔ رویداد' : 'Event summary' }}
            </p>
          </template>

          <p class="text-sm text-foreground-secondary">
            {{ isFa
              ? 'کارت‌ها هدر، بدنه و فوتر را بدون منطق کسب‌وکار ترکیب می‌کنند.'
              : 'Cards compose header, body, and footer without business logic.' }}
          </p>

          <template #footer>
            <div class="flex flex-wrap justify-end gap-2">
              <UiAppButton
                size="sm"
                variant="ghost"
              >
                {{ isFa ? 'انصراف' : 'Cancel' }}
              </UiAppButton>

              <UiAppButton size="sm">
                {{ isFa ? 'ذخیره' : 'Save' }}
              </UiAppButton>
            </div>
          </template>
        </UiAppCard>
      </section>

      <p class="pb-8 text-caption text-foreground-muted">
        Locale: {{ locale }} · Theme via header toggle · Not linked in production nav · {{ t('brand.name') }}
      </p>
    </main>
  </div>
</template>
