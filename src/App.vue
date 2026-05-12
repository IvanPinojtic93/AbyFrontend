<script setup lang="ts">
import { onMounted } from 'vue'
import AppHeader from './components/AppHeader.vue'
import { useCartStore } from './stores/cart'

const cartStore = useCartStore()

onMounted(() => {
  cartStore.initCart()
})
</script>

<template>
  <div>
    <AppHeader />
    <main>
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
main {
  min-height: calc(100vh - 57px);
}
</style>

