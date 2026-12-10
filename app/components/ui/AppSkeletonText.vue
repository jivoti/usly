<script setup lang="ts">
withDefaults(defineProps<{
  lines?: number
}>(), {
  lines: 3,
})

const widths = ['100%', '92%', '78%', '88%', '64%']
</script>

<template>
  <div class="flex flex-col gap-2" aria-hidden="true">
    <UiAppSkeleton
      v-for="index in lines"
      :key="index"
      height="0.75rem"
      :width="widths[(index - 1) % widths.length]"
    />
  </div>
</template>
