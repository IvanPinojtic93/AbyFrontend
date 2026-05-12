<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import type { Product } from '../api/types';
import { useCartStore } from '../stores/cart';
import { useSelectedProductStore } from '../stores/selectedProduct';

const props = defineProps<{
  product: Product
  selectedTags: Set<string>
}>()

const emit = defineEmits<{
  (e: 'toggleTag', tag: string): void
}>()

const router = useRouter()
const { selectedProduct } = storeToRefs(useSelectedProductStore())
const { items } = storeToRefs(useCartStore())

const quantityInCart = computed(
  () => items.value.find(i => i.productId === props.product.id)?.quantity ?? 0,
)

function openProduct(): void {
  selectedProduct.value = props.product
  router.push({ name: 'product', params: { id: props.product.id } })
}
</script>

<template>
  <button
    class="card"
    type="button"
    @click="openProduct()"
    @keydown.enter="openProduct()"
  >
    <div v-if="!product.isAvailable" class="sold-out-banner">Sold Out</div>
    <div class="card-body">
      <h3 class="product-name">{{ product.name }}</h3>
      <p class="product-desc">{{ product.description }}</p>
      <div class="tag-list">
        <span
          v-for="tag in product.tags"
          :key="tag"
          :class="['tag-chip', { active: selectedTags.has(tag) }]"
          @click.stop="emit('toggleTag', tag)"
        >{{ tag }}</span>
      </div>
    </div>
    <div class="card-footer">
      <span class="price">€{{ product.price.toFixed(2) }}</span>
      <span v-if="quantityInCart > 0" class="in-cart-badge">
        {{ quantityInCart }} in cart
      </span>
      <span class="view-link">View →</span>
    </div>
  </button>
</template>

<style scoped src="../styles/product-card.css" />
