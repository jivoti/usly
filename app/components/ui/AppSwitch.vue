<script setup lang="ts">
import { cn } from '~/utils/ui'

const model = defineModel<boolean>({ default: false })

const props = withDefaults(defineProps<{
  id?: string
  name?: string
  label?: string
  hint?: string
  disabled?: boolean
  describedBy?: string
}>(), {
  disabled: false,
})

function toggle() {
  if (props.disabled) return
  model.value = !model.value
}

function onKeydown(event: KeyboardEvent) {
  if (props.disabled) return
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault()
    toggle()
  }
}
</script>

<template>
  <div class="inline-flex items-start gap-3">
    <button
      :id="id"
      type="button"
      role="switch"
      :name="name"
      :aria-checked="model"
      :aria-label="label || undefined"
      :aria-describedby="describedBy"
      :disabled="disabled"
      :class="cn(
        'relative inline-flex h-11 w-12 shrink-0 items-center justify-center rounded-control',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
        'disabled:cursor-not-allowed disabled:opacity-50',
      )"
      @click="toggle"
      @keydown="onKeydown"
    >
      <span
        class="relative inline-flex h-6 w-10 items-center rounded-full border transition-colors"
        :class="model ? 'border-primary bg-primary' : 'border-border bg-surface-muted'"
        aria-hidden="true"
      >
        <span
          class="pointer-events-none absolute top-0.5 size-4 rounded-full shadow-sm transition-[inset-inline-start]"
          :class="model ? 'bg-on-primary' : 'bg-surface'"
          :style="{ insetInlineStart: model ? '1.25rem' : '0.2rem' }"
        />
      </span>
    </button>

    <div
      v-if="label || $slots.default || hint"
      class="min-w-0 pt-2.5"
    >
      <p
        v-if="label || $slots.default"
        class="text-sm text-foreground"
      >
        <template v-if="label">{{ label }}</template>

        <slot v-else />
      </p>

      <p
        v-if="hint"
        class="mt-0.5 text-caption text-foreground-muted"
      >
        {{ hint }}
      </p>
    </div>
  </div>
</template>
