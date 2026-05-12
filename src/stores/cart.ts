import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { deleteCart as deleteCartApi, getCart, saveCart as saveCartApi } from '../api/cart'
import type { CartItem, Product } from '../api/types'

const LOCAL_KEY = 'webshop:cart'

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])

  const itemCount = computed(() => items.value.reduce((sum, i) => sum + i.quantity, 0))

  const total = computed(() =>
    Math.round(items.value.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100) / 100,
  )

  function _saveLocal(): void {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(items.value))
  }

  async function _persist(): Promise<void> {
    try {
      await saveCartApi(items.value)
    } catch {
      // Not authenticated or service unavailable — fall back to localStorage
      _saveLocal()
    }
  }

  /** Call once on app mount — loads any previously saved guest cart. */
  function initCart(): void {
    try {
      const raw = localStorage.getItem(LOCAL_KEY)
      if (raw) items.value = JSON.parse(raw)
    } catch { /* ignore corrupt data */ }
  }

  /**
   * Call after login/register.
   * Merges the current guest cart into the user's Redis cart, then clears localStorage.
   */
  async function loadCart(): Promise<void> {
    const guestItems = [...items.value]
    try {
      const response = await getCart()
      const userItems = response.items ?? []
      for (const guest of guestItems) {
        const existing = userItems.find(i => i.productId === guest.productId)
        if (existing) {
          existing.quantity += guest.quantity
        } else {
          userItems.push(guest)
        }
      }
      items.value = userItems
    } catch { /* keep guest items if API unavailable */ }
    localStorage.removeItem(LOCAL_KEY)
    await _persist()
  }

  /** Call before logout — saves current cart to localStorage so it survives the session. */
  function saveToLocal(): void {
    _saveLocal()
  }

  function addToCart(product: Product): void {
    const existing = items.value.find(i => i.productId === product.id)
    if (existing) {
      existing.quantity++
    } else {
      items.value.push({
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity: 1,
        stockItemId: product.stockItemId,
      })
    }
    _persist()
  }

  function removeFromCart(productId: string): void {
    const idx = items.value.findIndex(i => i.productId === productId)
    if (idx !== -1) items.value.splice(idx, 1)
    _persist()
  }

  function updateQuantity(productId: string, quantity: number): void {
    if (quantity <= 0) {
      removeFromCart(productId)
      return
    }
    const item = items.value.find(i => i.productId === productId)
    if (item) item.quantity = quantity
    _persist()
  }

  async function clearCart(): Promise<void> {
    items.value = []
    localStorage.removeItem(LOCAL_KEY)
    try { await deleteCartApi() } catch { /* ignore */ }
  }

  return {
    items,
    itemCount,
    total,
    initCart,
    loadCart,
    saveToLocal,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
  }
})
