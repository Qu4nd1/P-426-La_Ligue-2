<script setup lang="ts">
import AppNavbar from './components/layout/AppNavbar.vue'
</script>

<template>
  <div class="min-h-screen bg-background text-text-primary">
    <AppNavbar />

    <main>
      <RouterView />
    </main>
  </div>
</template>