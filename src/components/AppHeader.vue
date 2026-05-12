<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { useCartStore } from '../stores/cart'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const { isAuthenticated, currentUsername } = storeToRefs(authStore)
const { logout } = authStore
const { itemCount, total } = storeToRefs(useCartStore())

async function handleLogout(): Promise<void> {
  await logout()
  router.push({ name: 'shop' })
}
</script>

<template>
  <header class="app-header">
    <span class="app-title" @click="router.push({ name: 'shop' })">WebShop</span>

    <nav class="nav">
      <button
        :class="['nav-btn', { active: route.name === 'shop' }]"
        @click="router.push({ name: 'shop' })"
      >
        Products
      </button>
      <button
        v-if="itemCount > 0"
        :class="['nav-btn', 'cart-nav', { active: route.name === 'cart' }]"
        @click="router.push({ name: 'cart' })"
      >
        Cart
        <span v-if="itemCount > 0" class="badge">{{ itemCount }}</span>
        <span v-if="total > 0" class="cart-total">€{{ total.toFixed(2) }}</span>
      </button>
      <button
        v-if="isAuthenticated"
        :class="['nav-btn', { active: route.name === 'orders' }]"
        @click="router.push({ name: 'orders' })"
      >
        My Orders
      </button>
    </nav>

    <div v-if="isAuthenticated" class="user-area">
      <span class="username">{{ currentUsername }}</span>
      <button class="signout-btn" @click="handleLogout">Sign Out</button>
    </div>

    <div v-else class="user-area guest-area">
      <button class="nav-btn" @click="router.push({ name: 'login' })">Sign In</button>
      <button class="nav-btn primary" @click="router.push({ name: 'register' })">Register</button>
    </div>
  </header>
</template>

<style scoped src="../styles/app-header.css" />

