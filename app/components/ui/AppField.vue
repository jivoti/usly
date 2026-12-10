<script setup lang="ts">
const props = withDefaults(defineProps<{
  label?: string
  hint?: string
  error?: string
  required?: boolean
  /** Optional fixed id; otherwise generated. */
  controlId?: string
}>(), {
  required: false,
})

const uid = useId()
const id = computed(() => props.controlId || `field-${uid}`)
const hintId = computed(() => `${id.value}-hint`)
const errorId = computed(() => `${id.value}-error`)
const describedBy = computed(() => {
  const ids: string[] = []
  if (props.hint) ids.push(hintId.value)
  if (props.error) ids.push(errorId.value)
  return ids.length ? ids.join(' ') : undefined
})

const slotProps = computed(() => ({
  id: id.value,
  describedBy: describedBy.value,
  invalid: Boolean(props.error),
  required: props.required,
}))
</script>

<template>
  <!--
    Wrapping <label> keeps association for slotted native inputs without an id
    (existing auth/panel forms). Prefer binding slot id/describedBy for App* controls.
  -->
  <label class="block">
    <span
      v-if="label"
      class="mb-1.5 flex items-baseline gap-1 text-label text-foreground-muted"
    >
      <span>{{ label }}</span>

      <span
        v-if="required"
        class="text-danger"
        aria-hidden="true"
      >*</span>

      <span
        v-if="required"
        class="sr-only"
      >(required)</span>
    </span>

    <slot v-bind="slotProps" />

    <span
      v-if="hint && !error"
      :id="hintId"
      class="mt-1.5 block text-caption text-foreground-muted"
    >
      {{ hint }}
    </span>

    <span
      v-if="error"
      :id="errorId"
      class="mt-1.5 block text-caption text-danger"
      role="alert"
    >
      {{ error }}
    </span>
  </label>
</template>
