<script setup lang="ts">
withDefaults(defineProps<{
  title: string
  description?: string
}>(), {})
</script>

<template>
  <div class="flex flex-col items-center px-6 py-12 text-center">
    <div
      v-if="$slots.icon"
      class="mb-4 inline-flex size-12 items-center justify-center rounded-card bg-surface-muted text-foreground-muted"
      aria-hidden="true"
    >
      <slot name="icon" />
    </div>

    <h3 class="font-display text-h3 text-foreground">
      {{ title }}
    </h3>

    <p
      v-if="description"
      class="mt-2 max-w-md text-sm leading-relaxed text-foreground-muted"
    >
      {{ description }}
    </p>

    <div
      v-if="$slots.action"
      class="mt-6"
    >
      <slot name="action" />
    </div>

    <slot />
  </div>
</template>
