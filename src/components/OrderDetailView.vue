<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getOrder } from '../api/orders'
import type { Order } from '../api/types'

const route = useRoute()
const router = useRouter()
const order = ref<Order | null>(null)
const loading = ref(true)
const errorMsg = ref('')

onMounted(async () => {
  try {
    order.value = await getOrder(route.params.id as string)
  } catch (e) {
    errorMsg.value = e instanceof Error ? e.message : 'Order not found'
  } finally {
    loading.value = false
  }
})

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString()
}
</script>

<template>
  <div class="order-detail">
    <button class="back-btn" @click="router.push({ name: 'orders' })">← Back to orders</button>

    <div v-if="loading" class="state-msg">Loading order…</div>
    <p v-else-if="errorMsg" role="alert" class="error">{{ errorMsg }}</p>

    <template v-else-if="order">
      <div class="header">
        <h2 class="page-title">Order details</h2>
        <span :class="['badge', order.status]">{{ order.status }}</span>
      </div>

      <dl class="meta">
        <div class="meta-row">
          <dt>Order ID</dt>
          <dd class="mono">{{ order.id }}</dd>
        </div>
        <div class="meta-row">
          <dt>Delivery address</dt>
          <dd>{{ order.deliveryAddress }}</dd>
        </div>
        <div class="meta-row">
          <dt>Placed at</dt>
          <dd>{{ formatDate(order.createdAt) }}</dd>
        </div>
        <div class="meta-row">
          <dt>Last updated</dt>
          <dd>{{ formatDate(order.updatedAt) }}</dd>
        </div>
      </dl>

      <h3 class="section-title">Items</h3>
      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th>Unit price</th>
            <th>Qty</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in order.items" :key="item.productId">
            <td>{{ item.productName }}</td>
            <td>€{{ item.price.toFixed(2) }}</td>
            <td>{{ item.quantity }}</td>
            <td>€{{ (item.price * item.quantity).toFixed(2) }}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td colspan="3" class="total-label">Total</td>
            <td class="total-value">€{{ order.total.toFixed(2) }}</td>
          </tr>
        </tfoot>
      </table>
    </template>
  </div>
</template>

<style scoped src="../styles/order-detail.css" />
