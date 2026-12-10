<script setup lang="ts">
import { cn, controlPaddingBySize, controlSurfaceClass, type UiSize } from '~/utils/ui'

const model = defineModel<string | number | null>({ default: '' })

withDefaults(defineProps<{
  id?: string
  name?: string
  required?: boolean
  disabled?: boolean
  invalid?: boolean
  size?: UiSize
  describedBy?: string
}>(), {
  size: 'md',
  required: false,
  disabled: false,
  invalid: false,
})
</script>

<template>
  <select
    :id="id"
    v-model="model"
    :name="name"
    :required="required"
    :disabled="disabled"
    :aria-invalid="invalid || undefined"
    :aria-describedby="describedBy"
    :class="cn(controlSurfaceClass, controlPaddingBySize[size], 'pe-8')"
  >
    <slot />
  </select>
</template>
