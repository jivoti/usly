<script setup lang="ts">
import { appRadioGroupKey, cn } from '~/utils/ui'

const props = withDefaults(defineProps<{
  value: string | number
  id?: string
  label?: string
  hint?: string
  disabled?: boolean
  name?: string
}>(), {
  disabled: false,
})

const group = inject(appRadioGroupKey, null)
const uid = useId()
const inputId = computed(() => props.id || `radio-${uid}`)
const inputName = computed(() => props.name || group?.name)
const isDisabled = computed(() => props.disabled || Boolean(group?.disabled.value))

const selected = computed({
  get: () => group?.model.value,
  set: (next) => {
    if (!group || isDisabled.value) return
    group.model.value = next
  },
})
</script>

<template>
  <label
    class="inline-flex items-start gap-2.5"
    :class="isDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'"
  >
    <input
      :id="inputId"
      v-model="selected"
      type="radio"
      :name="inputName"
      :value="value"
      :disabled="isDisabled"
      :class="cn(
        'mt-0.5 size-4 shrink-0 border border-border bg-surface accent-primary',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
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
