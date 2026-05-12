<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getMyOrders } from '../api/orders'
import type { Order } from '../api/types'

const orders = ref<Order[]>([])
const loading = ref(true)
const errorMsg = ref('')
const router = useRouter()

onMounted(async () => {
  try {
    const response = await getMyOrders()
    orders.value = response.orders
  } catch (e) {
    errorMsg.value = e instanceof Error ? e.message : 'Failed to load orders'
  } finally {
    loading.value = false
  }
})

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString()
}

function goToDetail(id: string) {
  router.push({ name: 'order-detail', params: { id } })
}
</script>

<template>
  <div class="orders-view">
    <h2 class="page-title">My Orders</h2>

    <div v-if="loading" class="state-msg">Loading orders…</div>
    <p v-else-if="errorMsg" role="alert" class="error">{{ errorMsg }}</p>

    <template v-else>
      <p class="count">{{ orders.length }} order{{ orders.length !== 1 ? 's' : '' }}</p>

      <div v-if="orders.length === 0" class="empty">No orders placed yet.</div>

      <table v-else>
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Items</th>
            <th>Total</th>
            <th>Delivery Address</th>
            <th>Status</th>
            <th>Placed At</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="order in orders" :key="order.id" class="clickable-row" @click="goToDetail(order.id)">
            <td class="mono">{{ order.id }}</td>
            <td>{{ Array.isArray(order.items) ? order.items.length : '—' }}</td>
            <td>€{{ order.total.toFixed(2) }}</td>
            <td class="address-cell">{{ order.deliveryAddress }}</td>
            <td>
              <span :class="['badge', order.status]">{{ order.status }}</span>
            </td>
            <td>{{ formatDate(order.createdAt) }}</td>
          </tr>
        </tbody>
      </table>
    </template>
  </div>
</template>

<style scoped src="../styles/orders-view.css" />
