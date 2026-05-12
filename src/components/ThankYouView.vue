<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';

const route = useRoute()
const router = useRouter()

const orderId = route.query.orderId as string | undefined
</script>

<template>
  <div class="thank-you">
    <div class="thank-you-card">
      <div class="icon">✓</div>
      <h1 class="title">Thank you for your order!</h1>
      <p class="subtitle">
        Your order has been placed and is being processed.
      </p>
      <p v-if="orderId" class="order-id">
        Order ID: <span class="mono">{{ orderId }}</span>
      </p>
      <p class="info">
        We'll handle payment in the background. You can track the status in
        <strong>My Orders</strong>.
      </p>
      <div class="actions">
        <button class="btn-primary" @click="router.push({ name: 'orders' })">
          View My Orders
        </button>
        <button class="btn-secondary" @click="router.push({ name: 'shop' })">
          Continue Shopping
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped src="../styles/thank-you.css" />
