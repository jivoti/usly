<script setup lang="ts">
import { cn, toneAlertAccentClass, toneAlertClass, type UiTone } from '~/utils/ui'

withDefaults(defineProps<{
  tone?: UiTone
  title?: string
  role?: 'alert' | 'status'
}>(), {
  tone: 'neutral',
  role: 'status',
})
</script>

<template>
  <div
    :role="role"
    :class="cn(
      'rounded-card border px-4 py-3 text-sm',
      toneAlertClass[tone],
    )"
  >
    <div class="flex gap-3">
      <div class="min-w-0 flex-1">
        <p
          v-if="title || $slots.title"
          :class="cn('font-medium', toneAlertAccentClass[tone])"
        >
          <slot name="title">{{ title }}</slot>
        </p>

        <div
          class="text-foreground-secondary"
          :class="(title || $slots.title) ? 'mt-1' : undefined"
        >
          <slot />
        </div>
      </div>

      <div
        v-if="$slots.action"
        class="shrink-0"
      >
        <slot name="action" />
      </div>
    </div>
  </div>
</template>
