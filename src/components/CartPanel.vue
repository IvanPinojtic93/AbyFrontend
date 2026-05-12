<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { checkout } from '../api/cart';
import { useAuthStore } from '../stores/auth';
import { useCartStore } from '../stores/cart';
import CartItem from './CartItem.vue';

const route = useRoute()
const router = useRouter()

const cartStore = useCartStore()
const { items, total } = storeToRefs(cartStore)
const { updateQuantity, removeFromCart, clearCart } = cartStore
const authStore = useAuthStore()
const { isAuthenticated, currentAddress } = storeToRefs(authStore)

type Step = 'cart' | 'checkout'
const step = ref<Step>('cart')

const deliveryAddress = ref('')
const placing = ref(false)
const successMsg = ref('')
const errorMsg = ref('')

// ── Quantity helpers ─────────────────────────────────────────────────────────

function handleQtyInput(productId: string, e: Event): void {
  const raw = Number.parseInt((e.target as HTMLInputElement).value, 10)
  if (Number.isNaN(raw) || raw < 1) {
    updateQuantity(productId, 1)
    return
  }
  updateQuantity(productId, raw)
}

function increment(productId: string, current: number): void {
  updateQuantity(productId, current + 1)
}

// Pre-fill address when entering checkout
function goToCheckout(): void {
  if (isAuthenticated.value && currentAddress.value) {
    deliveryAddress.value = currentAddress.value
  }
  // If returning from login with a saved address in the query
  const queryAddress = route.query.checkoutAddress
  if (typeof queryAddress === 'string' && queryAddress) {
    deliveryAddress.value = queryAddress
  }
  step.value = 'checkout'
  successMsg.value = ''
  errorMsg.value = ''
}

function goBackToCart(): void {
  step.value = 'cart'
  errorMsg.value = ''
}

function requestLogin(): void {
  router.push({
    name: 'login',
    query: { redirect: '/cart', checkoutAddress: deliveryAddress.value },
  })
}

async function placeOrder(): Promise<void> {
  if (!deliveryAddress.value.trim()) {
    errorMsg.value = 'Delivery address is required'
    return
  }
  placing.value = true
  errorMsg.value = ''
  try {
    const { orderId } = await checkout({
      items: items.value,
      deliveryAddress: deliveryAddress.value.trim(),
    })
    await clearCart()
    step.value = 'cart'
    router.push({ name: 'thank-you', query: { orderId } })
  } catch (e) {
    errorMsg.value = e instanceof Error ? e.message : 'Checkout failed'
  } finally {
    placing.value = false
  }
}
</script>

<template>
  <div class="cart-panel">

    <!-- ── Cart step ──────────────────────────────────────────────── -->
    <template v-if="step === 'cart'">
      <h2 class="cart-title">Your Cart</h2>

      <output v-if="successMsg" class="success">{{ successMsg }}</output>
      <p v-if="errorMsg" role="alert" class="error">{{ errorMsg }}</p>

      <div v-if="items.length === 0 && !successMsg" class="empty">
        Your cart is empty. Add some products!
      </div>

      <template v-else-if="items.length > 0">
        <div class="item-list">
          <CartItem
            v-for="item in items"
            :key="item.productId"
            :item="item"
            :available="null"
            @update-quantity="updateQuantity"
            @remove="removeFromCart"
            @qty-input="handleQtyInput"
            @increment="increment"
          />
        </div>

        <div class="cart-footer">
          <span class="total-label">Total</span>
          <span class="total-amount">€{{ total.toFixed(2) }}</span>
        </div>

        <button class="buy-btn" @click="goToCheckout">Proceed to Checkout</button>
      </template>
    </template>

    <!-- ── Checkout step ──────────────────────────────────────────── -->
    <template v-else>
      <div class="checkout-header">
        <button class="back-btn" @click="goBackToCart">Back to Cart</button>
        <h2 class="cart-title">Checkout</h2>
      </div>

      <!-- Order summary -->
      <div class="summary">
        <div v-for="item in items" :key="item.productId" class="summary-row">
          <span>{{ item.productName }} x{{ item.quantity }}</span>
          <span>€{{ (item.price * item.quantity).toFixed(2) }}</span>
        </div>
        <div class="summary-total">
          <span>Total</span>
          <span>€{{ total.toFixed(2) }}</span>
        </div>
      </div>

      <!-- Login gate: must be authenticated to proceed -->
      <div v-if="!isAuthenticated" class="login-gate">
        <p class="gate-text">You must be signed in to complete your order.</p>
        <button class="buy-btn" @click="requestLogin">Sign In to Continue</button>
      </div>

      <!-- Address section: only shown when authenticated -->
      <div v-else class="address-section">
        <label for="delivery-address" class="address-label">Delivery Address *</label>
        <input
          id="delivery-address"
          v-model="deliveryAddress"
          type="text"
          class="address-input"
          placeholder="e.g. 123 Main St, City"
          required
        />
      </div>

      <p v-if="errorMsg" role="alert" class="error">{{ errorMsg }}</p>

      <button v-if="isAuthenticated" class="buy-btn" :disabled="placing" @click="placeOrder">
        {{ placing ? 'Processing...' : 'Place Order' }}
      </button>
    </template>
  </div>
</template>

<style scoped src="../styles/cart-panel.css" />
