<script setup lang="ts">
defineProps<{
  label: string
  type?: string
  required?: boolean
}>()
</script>

<template>
  <label class="block">
    <span class="mb-1.5 block text-xs text-ink-muted">{{ label }}</span>
    <slot>
      <input
        :type="type ?? 'text'"
        :required="required"
        class="w-full rounded-sm border border-line bg-ivory px-3 py-2.5 text-sm text-ink outline-none transition focus:border-gold"
      >
    </slot>
  </label>
</template>
