<script setup lang="ts">
import type { InvitationConfigDto } from '#shared/types/api'
import { getInvitationTemplate } from '#shared/utils/invitation-templates'
import { formatEventSchedule } from '~/utils/format-event'

const props = withDefaults(defineProps<{
  templateSlug: string
  headline: string
  message: string | null
  config: InvitationConfigDto
  event: {
    title: string
    typeSlug: string
    typeName: string
    scheduledAt: string | null
    hasStartTime?: boolean
    endsAt?: string | null
    timezone?: string
    venueName: string | null
    venueAddress: string | null
  }
  draftPreview?: boolean
}>(), {
  draftPreview: false,
})

const { t, locale } = useI18n()
const catalog = useCatalogLabel()

const template = computed(() => getInvitationTemplate(props.templateSlug))

const dateLabel = computed(() => {
  if (props.config.showDate === false) {
    return null
  }

  return formatEventSchedule({
    scheduledAt: props.event.scheduledAt,
    endsAt: props.event.endsAt,
    hasStartTime: props.event.hasStartTime === true,
    timezone: props.event.timezone ?? 'Asia/Tehran',
    locale: locale.value,
  })
})

const venueLabel = computed(() => {
  if (props.config.showVenue === false) {
    return null
  }

  if (!props.event.venueName && !props.event.venueAddress) {
    return null
  }

  if (props.event.venueName && props.event.venueAddress) {
    return `${props.event.venueName} · ${props.event.venueAddress}`
  }

  return props.event.venueName || props.event.venueAddress
})

const accentClass = computed(() => {
  switch (props.config.accent) {
    case 'wine':
      return 'invite-accent-wine'
    case 'stone':
      return 'invite-accent-stone'
    case 'forest':
      return 'invite-accent-forest'
    case 'bronze':
    default:
      return 'invite-accent-bronze'
  }
})

const layoutClass = computed(() => `invite-layout-${template.value.layout}`)
</script>

<template>
  <article
    class="invite-canvas relative overflow-hidden rounded-card border border-border bg-surface px-6 py-10 text-center sm:px-10 sm:py-12"
    :class="[accentClass, layoutClass]"
    :aria-label="draftPreview ? t('panel.invitationBuilder.previewLabel') : t('invite.kicker')"
  >
    <p
      v-if="draftPreview"
      class="mb-4 text-[0.65rem] font-medium uppercase tracking-[0.28em] text-foreground-muted"
    >
      {{ t('panel.invitationBuilder.draftPreview') }}
    </p>

    <p class="invite-kicker text-xs tracking-[0.35em]">
      {{ t('invite.kicker') }}
    </p>

    <p class="mt-4 text-sm text-foreground-muted">
      {{ catalog.eventType(event.typeSlug, event.typeName) }}
    </p>

    <h1 class="invite-headline mt-2 font-display text-4xl leading-tight text-foreground sm:text-5xl">
      {{ headline || event.title }}
    </h1>

    <div class="invite-rule mx-auto my-7 h-px max-w-40" aria-hidden="true" />

    <p class="invite-invitee font-display text-2xl">
      {{ t('invite.youAreInvited') }}
    </p>

    <p
      v-if="config.intro"
      class="mt-4 text-sm leading-7 text-foreground-secondary"
    >
      {{ config.intro }}
    </p>

    <p
      v-if="message"
      class="mt-5 text-sm leading-8 text-foreground-secondary"
    >
      {{ message }}
    </p>

    <p
      v-if="dateLabel"
      class="mt-6 text-sm text-foreground-muted"
    >
      {{ dateLabel }}
    </p>

    <p
      v-if="venueLabel"
      class="mt-2 text-sm text-foreground-muted"
    >
      {{ venueLabel }}
    </p>
  </article>
</template>

<style scoped>
.invite-kicker,
.invite-invitee,
.invite-rule {
  color: var(--invite-accent);
}

.invite-rule {
  background: var(--invite-accent);
  opacity: 0.55;
}

.invite-accent-bronze {
  --invite-accent: var(--usly-color-accent);
}

.invite-accent-wine {
  --invite-accent: var(--usly-color-primary);
}

.invite-accent-stone {
  --invite-accent: var(--usly-color-text-muted);
}

.invite-accent-forest {
  --invite-accent: var(--palette-success-500);
}

.invite-layout-classic {
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--usly-color-surface) 88%, var(--invite-accent)) 0%, var(--usly-color-surface) 48%);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--invite-accent) 12%, transparent);
}

.invite-layout-garden {
  border-style: dashed;
  border-width: 1.5px;
  border-color: color-mix(in srgb, var(--invite-accent) 40%, var(--usly-color-border));
  background:
    radial-gradient(circle at 12% 18%, color-mix(in srgb, var(--invite-accent) 10%, transparent), transparent 42%),
    radial-gradient(circle at 88% 82%, color-mix(in srgb, var(--invite-accent) 8%, transparent), transparent 40%),
    var(--usly-color-surface);
}

.invite-layout-modern {
  border-radius: 0.35rem;
  text-align: start;
  border-color: color-mix(in srgb, var(--invite-accent) 55%, var(--usly-color-border));
  border-inline-start-width: 4px;
  border-inline-start-color: var(--invite-accent);
  background: var(--usly-color-surface);
}

.invite-layout-modern .invite-headline {
  letter-spacing: -0.02em;
}

.invite-layout-modern .invite-rule {
  margin-inline: 0;
  max-width: 6rem;
  height: 2px;
  opacity: 0.9;
}

.invite-layout-modern .invite-kicker {
  letter-spacing: 0.22em;
}

@media (prefers-reduced-motion: reduce) {
  .invite-canvas {
    transition: none;
  }
}
</style>
