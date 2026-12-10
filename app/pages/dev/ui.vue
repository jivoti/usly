<script setup lang="ts">
definePageMeta({
  layout: false,
})

useSeoMeta({
  title: 'UI Library — Usly Dev',
  robots: 'noindex',
})

const email = ref('')
const bio = ref('')
const plan = ref('pro')
const agree = ref(false)
const notify = ref(true)
const channel = ref('email')
</script>

<template>
  <div class="min-h-screen bg-background text-foreground">
    <header class="border-b border-border bg-surface px-6 py-4">
      <div class="mx-auto flex max-w-5xl items-center justify-between gap-4">
        <div>
          <p class="text-caption tracking-[0.2em] text-accent uppercase">Phase 2</p>
          <h1 class="font-display text-h3">UI Component Library</h1>
        </div>
        <div class="flex items-center gap-2">
          <ChromeLocaleSwitch />
          <ChromeThemeSwitch />
        </div>
      </div>
    </header>

    <main class="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-10">
      <section class="space-y-4">
        <h2 class="font-display text-h3">Actions</h2>
        <div class="flex flex-wrap items-center gap-3">
          <UiAppButton>Primary</UiAppButton>
          <UiAppButton variant="secondary">Secondary</UiAppButton>
          <UiAppButton variant="outline">Outline</UiAppButton>
          <UiAppButton variant="ghost">Ghost</UiAppButton>
          <UiAppButton variant="danger">Danger</UiAppButton>
          <UiAppButton variant="gold">Gold</UiAppButton>
          <UiAppButton loading>
            Loading
          </UiAppButton>
          <UiAppButton disabled>Disabled</UiAppButton>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <UiAppButton size="sm">Small</UiAppButton>
          <UiAppButton size="md">Medium</UiAppButton>
          <UiAppButton size="lg">Large</UiAppButton>
          <UiAppIconButton label="Close">
            <span class="text-base leading-none">×</span>
          </UiAppIconButton>
          <UiAppSpinner />
        </div>
      </section>

      <section class="space-y-4">
        <h2 class="font-display text-h3">Form controls</h2>
        <div class="grid gap-4 md:grid-cols-2">
          <UiAppField label="Email" hint="Used for invitations and login" required>
            <template #default="{ id, describedBy, invalid, required }">
              <UiAppInput
                :id="id"
                v-model="email"
                type="email"
                :described-by="describedBy"
                :invalid="invalid"
                :required="required"
                placeholder="host@usly.local"
              />
            </template>
          </UiAppField>
          <UiAppField label="Plan" error="Choose a plan to continue">
            <template #default="{ id, describedBy, invalid }">
              <UiAppSelect
                :id="id"
                v-model="plan"
                :described-by="describedBy"
                :invalid="invalid"
              >
                <option value="free">Free</option>
                <option value="pro">Pro</option>
                <option value="studio">Studio</option>
              </UiAppSelect>
            </template>
          </UiAppField>
          <div class="md:col-span-2">
            <UiAppField label="Guest note">
              <template #default="{ id, describedBy }">
                <UiAppTextarea
                  :id="id"
                  v-model="bio"
                  :described-by="describedBy"
                  placeholder="Optional message for guests"
                />
              </template>
            </UiAppField>
          </div>
        </div>
        <div class="flex flex-col gap-3">
          <UiAppCheckbox v-model="agree" label="I agree to host terms" hint="Required before publishing" />
          <UiAppSwitch v-model="notify" label="Email me RSVP updates" />
          <UiAppRadioGroup v-model="channel" legend="Preferred channel" name="channel">
            <UiAppRadio value="email" label="Email" />
            <UiAppRadio value="sms" label="SMS" />
            <UiAppRadio value="both" label="Both" />
          </UiAppRadioGroup>
        </div>
      </section>

      <section class="space-y-4">
        <h2 class="font-display text-h3">Feedback</h2>
        <div class="flex flex-wrap gap-2">
          <UiAppBadge>Neutral</UiAppBadge>
          <UiAppBadge tone="success">Success</UiAppBadge>
          <UiAppBadge tone="warning">Warning</UiAppBadge>
          <UiAppBadge tone="danger">Danger</UiAppBadge>
          <UiAppBadge tone="info">Info</UiAppBadge>
        </div>
        <div class="grid gap-3">
          <UiAppAlert tone="success" title="Invitation published">
            Guests can open the public link now.
          </UiAppAlert>
          <UiAppAlert tone="warning" title="Guest limit approaching">
            Upgrade to keep collecting RSVPs past your plan limit.
          </UiAppAlert>
          <UiAppAlert tone="danger" title="Payment failed" role="alert">
            Renew billing to restore publishing.
          </UiAppAlert>
          <UiAppAlert tone="info" title="Tip">
            Bronze accents are for invitation moments, not dense SaaS chrome.
          </UiAppAlert>
        </div>
        <UiAppCard>
          <UiAppEmptyState
            title="No events yet"
            description="Create your first invitation to start collecting RSVPs."
          >
            <template #action>
              <UiAppButton size="sm">Create event</UiAppButton>
            </template>
          </UiAppEmptyState>
        </UiAppCard>
        <UiAppSkeletonGroup>
          <UiAppSkeleton height="2.5rem" width="40%" />
          <UiAppSkeletonText :lines="3" />
        </UiAppSkeletonGroup>
      </section>

      <section class="space-y-4">
        <h2 class="font-display text-h3">Content</h2>
        <div class="flex flex-wrap items-center gap-4">
          <UiAppAvatar name="Sara Host" size="lg" />
          <UiAppAvatar name="Ali" size="md" />
          <UiAppAvatar size="sm" />
        </div>
        <UiAppCard elevated>
          <template #header>
            <p class="text-sm font-medium">Event summary</p>
          </template>
          <p class="text-sm text-foreground-secondary">
            Cards compose header, body, and footer without business logic.
          </p>
          <template #footer>
            <div class="flex justify-end gap-2">
              <UiAppButton size="sm" variant="ghost">Cancel</UiAppButton>
              <UiAppButton size="sm">Save</UiAppButton>
            </div>
          </template>
        </UiAppCard>
      </section>
    </main>
  </div>
</template>
