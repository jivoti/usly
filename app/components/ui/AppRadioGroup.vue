<script setup lang="ts">
import type { Ref } from 'vue'
import { appRadioGroupKey } from '~/utils/ui'

const model = defineModel<string | number | null>()

const props = withDefaults(defineProps<{
  name?: string
  disabled?: boolean
  legend?: string
}>(), {
  disabled: false,
})

const uid = useId()
const groupName = computed(() => props.name || `radio-${uid}`)
const disabledRef = toRef(props, 'disabled')

provide(appRadioGroupKey, {
  model: model as Ref<string | number | null | undefined>,
  get name() {
    return groupName.value
  },
  disabled: disabledRef,
})
</script>

<template>
  <fieldset class="min-w-0 border-0 p-0" :disabled="disabled">
    <legend v-if="legend" class="mb-2 text-label text-foreground-muted">
      {{ legend }}
    </legend>
    <div class="flex flex-col gap-2">
      <slot />
    </div>
  </fieldset>
</template>
