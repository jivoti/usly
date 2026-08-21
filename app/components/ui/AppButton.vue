<script setup lang="ts">
withDefaults(defineProps<{
  to?: string
  type?: 'button' | 'submit'
  variant?: 'primary' | 'gold' | 'ghost' | 'outline'
  block?: boolean
  disabled?: boolean
}>(), {
  type: 'button',
  variant: 'primary',
  block: false,
  disabled: false,
})

const localePath = useLocalePath()

const classes = {
  primary:
    'bg-burgundy text-on-accent hover:bg-burgundy-deep border-burgundy',
  gold:
    'bg-gold text-on-gold hover:bg-gold-bright border-gold',
  ghost:
    'bg-transparent text-ink hover:bg-parchment-deep/60 border-transparent',
  outline:
    'bg-transparent text-ink hover:bg-ivory border-line',
}

function localized(to?: string) {
  if (!to || to.startsWith('#') || to.startsWith('http')) {
    return to
  }

  return localePath(to)
}
</script>

<template>
  <NuxtLink
    v-if="to"
    :to="localized(to)"
    class="inline-flex items-center justify-center rounded-sm border px-5 py-2.5 text-sm tracking-wide transition-colors"
    :class="[classes[variant], block ? 'w-full' : '']"
  >
    <slot />
  </NuxtLink>
  <button
    v-else
    :type="type"
    :disabled="disabled"
    class="inline-flex items-center justify-center rounded-sm border px-5 py-2.5 text-sm tracking-wide transition-colors disabled:cursor-not-allowed disabled:opacity-50"
    :class="[classes[variant], block ? 'w-full' : '']"
  >
    <slot />
  </button>
</template>
