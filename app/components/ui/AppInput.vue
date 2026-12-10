<script setup lang="ts">
import { cn, controlPaddingBySize, controlSurfaceClass, type UiSize } from '~/utils/ui'

const model = defineModel<string | number | null>({ default: '' })

withDefaults(defineProps<{
  id?: string
  type?: string
  name?: string
  placeholder?: string
  autocomplete?: string
  required?: boolean
  disabled?: boolean
  readonly?: boolean
  invalid?: boolean
  size?: UiSize
  describedBy?: string
  minlength?: number | string
  maxlength?: number | string
  min?: number | string
  max?: number | string
  step?: number | string
}>(), {
  type: 'text',
  size: 'md',
  required: false,
  disabled: false,
  readonly: false,
  invalid: false,
})
</script>

<template>
  <input
    :id="id"
    v-model="model"
    :type="type"
    :name="name"
    :placeholder="placeholder"
    :autocomplete="autocomplete"
    :required="required"
    :disabled="disabled"
    :readonly="readonly"
    :minlength="minlength"
    :maxlength="maxlength"
    :min="min"
    :max="max"
    :step="step"
    :aria-invalid="invalid || undefined"
    :aria-describedby="describedBy"
    :class="cn(controlSurfaceClass, controlPaddingBySize[size])"
  >
</template>
