<script setup lang="ts">
import type { CartItem } from '../api/types';

const props = defineProps<{
  item: CartItem
  available?: number | null
}>()

const emit = defineEmits<{
  (e: 'updateQuantity', productId: string, quantity: number): void
  (e: 'remove', productId: string): void
  (e: 'qtyInput', productId: string, event: Event): void
  (e: 'increment', productId: string, current: number): void
}>()

function stockClass(): string {
  if (props.available == null) return 'ok'
  if (props.available === 0) return 'out'
  if (props.available <= 5) return 'low'
  return 'ok'
}
</script>

<template>
  <div class="item-row">
    <div class="item-info">
      <span class="item-name">{{ item.productName }}</span>
      <span class="item-price">€{{ item.price.toFixed(2) }} each</span>
      <span
        v-if="available !== null"
        :class="['stock-badge', stockClass()]"
      >
        {{ available === 0 ? 'Out of stock' : `${available} in stock` }}
      </span>
    </div>
    <div class="item-controls">
      <button class="qty-btn" @click="emit('updateQuantity', item.productId, item.quantity - 1)">-</button>
      <input
        class="qty-input"
        type="number"
        :value="item.quantity"
        min="1"
        :max="available ?? undefined"
        @input="emit('qtyInput', item.productId, $event)"
      />
      <button
        class="qty-btn"
        :disabled="available != null && item.quantity >= available"
        @click="emit('increment', item.productId, item.quantity)"
      >+</button>
      <button class="remove-btn" aria-label="Remove" @click="emit('remove', item.productId)">x</button>
    </div>
    <span class="item-subtotal">€{{ (item.price * item.quantity).toFixed(2) }}</span>
  </div>
</template>

<style scoped src="../styles/cart-item.css" />
