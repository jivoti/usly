<script setup lang="ts">
import { cn, controlPaddingBySize, controlSurfaceClass, type UiSize } from '~/utils/ui'

const model = defineModel<string>({ default: '' })

withDefaults(defineProps<{
  id?: string
  name?: string
  placeholder?: string
  rows?: number
  required?: boolean
  disabled?: boolean
  readonly?: boolean
  invalid?: boolean
  size?: UiSize
  describedBy?: string
  maxlength?: number | string
}>(), {
  rows: 4,
  size: 'md',
  required: false,
  disabled: false,
  readonly: false,
  invalid: false,
})
</script>

<template>
  <textarea
    :id="id"
    v-model="model"
    :name="name"
    :placeholder="placeholder"
    :rows="rows"
    :required="required"
    :disabled="disabled"
    :readonly="readonly"
    :maxlength="maxlength"
    :aria-invalid="invalid || undefined"
    :aria-describedby="describedBy"
    :class="cn(controlSurfaceClass, controlPaddingBySize[size], 'resize-y leading-relaxed')"
  />
</template>
