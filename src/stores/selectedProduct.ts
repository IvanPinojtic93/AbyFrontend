import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Product } from '../api/types'

export const useSelectedProductStore = defineStore('selectedProduct', () => {
  const selectedProduct = ref<Product | null>(null)
  return { selectedProduct }
})
