<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { fetchInventory } from '../api/inventory';
import { useCartStore } from '../stores/cart';
import { useSelectedProductStore } from '../stores/selectedProduct';

const router = useRouter()
const { selectedProduct } = storeToRefs(useSelectedProductStore())

// Redirect to shop if arrived without a product (e.g., direct URL)
onMounted(() => {
  if (!selectedProduct.value) {
    router.replace({ name: 'shop' })
  }
})

const product = computed(() => selectedProduct.value!)

const cartStore = useCartStore()
const { items } = storeToRefs(cartStore)
const { addToCart, updateQuantity } = cartStore

// Current quantity of this product already in the cart
const inCart = computed(
  () => items.value.find(i => i.productId === product.value?.id)?.quantity ?? 0,
)

const available = ref<number | null>(null)
const loadingStock = ref(true)
const stockError = ref('')

// Max additional items the user can add
const maxAddable = computed(() => {
  if (available.value === null) return 0
  return Math.max(0, available.value - inCart.value)
})

// How many the user wants to add (quantity picker)
const qty = ref(1)

// Clamp qty when maxAddable changes
function clampQty(): void {
  if (qty.value < 1) qty.value = 1
  if (maxAddable.value > 0 && qty.value > maxAddable.value) qty.value = maxAddable.value
}

onMounted(async () => {
  if (!selectedProduct.value) return
  try {
    const res = await fetchInventory(product.value.stockItemId)
    available.value = res.available
    clampQty()
  } catch (e) {
    stockError.value = e instanceof Error ? e.message : 'Could not load stock'
  } finally {
    loadingStock.value = false
  }
})

function addQty(delta: number): void {
  const next = qty.value + delta
  qty.value = Math.max(1, Math.min(next, maxAddable.value))
}

function handleQtyInput(e: Event): void {
  const raw = Number.parseInt((e.target as HTMLInputElement).value, 10)
  if (Number.isNaN(raw)) { qty.value = 1; return }
  qty.value = Math.max(1, Math.min(raw, maxAddable.value))
}

function handleAddToCart(): void {
  for (let i = 0; i < qty.value; i++) {
    addToCart(product.value)
  }
  qty.value = 1
}
</script>

<template>
  <div v-if="product" class="product-page">
    <!-- Back -->
    <button class="back-btn" @click="router.push({ name: 'shop' })">‹ Back to Products</button>

    <div class="layout">
      <!-- Left: product info -->
      <div class="info-panel">
        <div class="tag-list">
          <span v-for="tag in product.tags" :key="tag" class="tag-chip">{{ tag }}</span>
        </div>
        <h1 class="product-name">{{ product.name }}</h1>
        <div v-if="!product.isAvailable" class="sold-out-banner">Sold Out</div>
        <p class="product-desc">{{ product.description }}</p>
        <div class="price">€{{ product.price.toFixed(2) }}</div>
      </div>

      <!-- Right: stock + add to cart -->
      <div class="action-panel">
        <div class="stock-box">
          <span class="stock-label">In stock</span>
          <span v-if="loadingStock" class="stock-value loading">—</span>
          <span v-else-if="stockError" class="stock-value error">?</span>
          <span
            v-else
            :class="['stock-value', available === 0 ? 'out' : available! <= 5 ? 'low' : 'ok']"
          >
            {{ available === 0 ? 'Out of stock' : available }}
          </span>
        </div>

        <p v-if="stockError" class="error-note">{{ stockError }}</p>

        <div v-if="inCart > 0" class="in-cart-note">
          {{ inCart }} already in your cart
        </div>

        <template v-if="!loadingStock && available !== null && available > 0 && maxAddable > 0 && product.isAvailable">
          <div class="qty-row">
            <button class="qty-btn" :disabled="qty <= 1" @click="addQty(-1)">−</button>
            <input
              class="qty-input"
              type="number"
              :value="qty"
              :min="1"
              :max="maxAddable"
              @change="handleQtyInput"
              @blur="handleQtyInput"
            />
            <button class="qty-btn" :disabled="qty >= maxAddable" @click="addQty(1)">+</button>
          </div>
          <p class="qty-hint">Max you can add: {{ maxAddable }}</p>
          <p v-if="qty > 1" class="qty-total">Total: €{{ (product.price * qty).toFixed(2) }}</p>
          <button class="add-btn" @click="handleAddToCart">
            Add {{ qty }} to Cart
          </button>
        </template>

        <div
          v-else-if="!loadingStock && available !== null && (available === 0 || maxAddable === 0 || !product.isAvailable)"
          class="at-max-section"
        >
          <div class="unavailable">
            {{ !product.isAvailable ? 'This product is no longer available' : available === 0 ? 'Out of stock' : 'Cart is at maximum available stock' }}
          </div>
          <div v-if="maxAddable === 0 && inCart > 0 && product.isAvailable" class="reduce-row">
            <span class="reduce-label">You have {{ inCart }} in cart</span>
            <button class="qty-btn" @click="updateQuantity(product.id, inCart - 1)">−</button>
            <span class="qty-display">{{ inCart }}</span>
            <button class="qty-btn" :disabled="inCart >= (available ?? 0)" @click="updateQuantity(product.id, inCart + 1)">+</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped src="../styles/product-page.css" />
