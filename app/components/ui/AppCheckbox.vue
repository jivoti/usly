<script setup lang="ts">
import { cn } from '~/utils/ui'

const model = defineModel<boolean>({ default: false })

withDefaults(defineProps<{
  id?: string
  name?: string
  value?: string
  label?: string
  hint?: string
  disabled?: boolean
  required?: boolean
  invalid?: boolean
  describedBy?: string
}>(), {
  disabled: false,
  required: false,
  invalid: false,
})
</script>

<template>
  <label
    class="inline-flex items-start gap-2.5"
    :class="disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'"
  >
    <input
      :id="id"
      v-model="model"
      type="checkbox"
      :name="name"
      :value="value"
      :disabled="disabled"
      :required="required"
      :aria-invalid="invalid || undefined"
      :aria-describedby="describedBy"
      :class="cn(
        'mt-0.5 size-4 shrink-0 rounded-[0.2rem] border border-border bg-surface text-primary',
        'accent-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
      )"
    >
    <span v-if="label || $slots.default || hint" class="min-w-0">
      <span v-if="label || $slots.default" class="block text-sm text-foreground">
        <template v-if="label">{{ label }}</template>
        <slot v-else />
      </span>
      <span v-if="hint" class="mt-0.5 block text-caption text-foreground-muted">{{ hint }}</span>
    </span>
  </label>
</template>
