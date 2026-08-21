<script setup lang="ts">
useDocumentChrome()

useHead({
  title: 'Usly',
})
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
