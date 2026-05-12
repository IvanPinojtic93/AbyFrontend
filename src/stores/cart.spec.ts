import type { CartItem, Product } from '@/api/types'
import { useCartStore } from '@/stores/cart'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/api/cart', () => ({
  getCart: vi.fn().mockResolvedValue({ items: [] }),
  saveCart: vi.fn().mockResolvedValue(undefined),
  deleteCart: vi.fn().mockResolvedValue(undefined),
  checkout: vi.fn(),
  getMyOrders: vi.fn(),
}))

const LOCAL_KEY = 'webshop:cart'

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'prod-1',
    name: 'Widget',
    description: 'A widget',
    price: 9.99,
    tags: [],
    isAvailable: true,
    stockItemId: '00000001-0000-0000-0002-000000000000',
    ...overrides,
  }
}

function makeCartItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    productId: 'prod-1',
    productName: 'Widget',
    price: 9.99,
    quantity: 1,
    stockItemId: '00000001-0000-0000-0002-000000000000',
    ...overrides,
  }
}

describe('Cart Store', () => {
  beforeEach(() => {
    localStorage.clear()
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('addToCart', () => {
    it('adds a new item when the product is not in the cart', () => {
      const cart = useCartStore()
      cart.addToCart(makeProduct())
      expect(cart.items).toHaveLength(1)
      expect(cart.items[0].productId).toBe('prod-1')
      expect(cart.items[0].quantity).toBe(1)
    })

    it('increments quantity when the product is already in the cart', () => {
      const cart = useCartStore()
      cart.addToCart(makeProduct())
      cart.addToCart(makeProduct())
      expect(cart.items).toHaveLength(1)
      expect(cart.items[0].quantity).toBe(2)
    })

    it('stores the correct name and price from the product', () => {
      const cart = useCartStore()
      cart.addToCart(makeProduct({ name: 'Gadget', price: 19.99 }))
      expect(cart.items[0].productName).toBe('Gadget')
      expect(cart.items[0].price).toBe(19.99)
    })

    it('handles multiple distinct products independently', () => {
      const cart = useCartStore()
      cart.addToCart(makeProduct({ id: 'prod-1', name: 'Widget' }))
      cart.addToCart(makeProduct({ id: 'prod-2', name: 'Gadget' }))
      expect(cart.items).toHaveLength(2)
    })
  })

  describe('removeFromCart', () => {
    it('removes the item with the given productId', () => {
      const cart = useCartStore()
      cart.addToCart(makeProduct({ id: 'prod-1' }))
      cart.addToCart(makeProduct({ id: 'prod-2', name: 'Gadget' }))
      cart.removeFromCart('prod-1')
      expect(cart.items).toHaveLength(1)
      expect(cart.items[0].productId).toBe('prod-2')
    })

    it('does nothing when the productId is not in the cart', () => {
      const cart = useCartStore()
      cart.addToCart(makeProduct())
      cart.removeFromCart('does-not-exist')
      expect(cart.items).toHaveLength(1)
    })
  })

  describe('updateQuantity', () => {
    it('updates the quantity for the given productId', () => {
      const cart = useCartStore()
      cart.addToCart(makeProduct())
      cart.updateQuantity('prod-1', 5)
      expect(cart.items[0].quantity).toBe(5)
    })

    it('removes the item when quantity is set to 0', () => {
      const cart = useCartStore()
      cart.addToCart(makeProduct())
      cart.updateQuantity('prod-1', 0)
      expect(cart.items).toHaveLength(0)
    })

    it('removes the item when quantity is negative', () => {
      const cart = useCartStore()
      cart.addToCart(makeProduct())
      cart.updateQuantity('prod-1', -3)
      expect(cart.items).toHaveLength(0)
    })
  })

  describe('computed values', () => {
    it('itemCount sums the quantity of all items', () => {
      const cart = useCartStore()
      cart.addToCart(makeProduct({ id: 'prod-1' }))
      cart.addToCart(makeProduct({ id: 'prod-1' }))
      cart.addToCart(makeProduct({ id: 'prod-2', name: 'Gadget' }))
      expect(cart.itemCount).toBe(3)
    })

    it('total computes the correct sum of price × quantity', () => {
      const cart = useCartStore()
      cart.addToCart(makeProduct({ id: 'prod-1', price: 10 }))
      cart.addToCart(makeProduct({ id: 'prod-2', name: 'Gadget', price: 5.5 }))
      expect(cart.total).toBe(15.5)
    })

    it('total is 0 when the cart is empty', () => {
      const cart = useCartStore()
      expect(cart.total).toBe(0)
    })

    it('itemCount is 0 when the cart is empty', () => {
      const cart = useCartStore()
      expect(cart.itemCount).toBe(0)
    })
  })

  describe('localStorage', () => {
    it('initCart loads items from localStorage', () => {
      localStorage.setItem(LOCAL_KEY, JSON.stringify([makeCartItem()]))
      const cart = useCartStore()
      cart.initCart()
      expect(cart.items).toHaveLength(1)
      expect(cart.items[0].productId).toBe('prod-1')
    })

    it('initCart does nothing when localStorage is empty', () => {
      const cart = useCartStore()
      cart.initCart()
      expect(cart.items).toHaveLength(0)
    })

    it('initCart ignores corrupt localStorage data without throwing', () => {
      localStorage.setItem(LOCAL_KEY, 'not-valid-json{{{')
      const cart = useCartStore()
      expect(() => cart.initCart()).not.toThrow()
      expect(cart.items).toHaveLength(0)
    })

    it('saveToLocal writes current items to localStorage', () => {
      const cart = useCartStore()
      cart.addToCart(makeProduct())
      cart.saveToLocal()
      const stored: CartItem[] = JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '[]')
      expect(stored).toHaveLength(1)
      expect(stored[0].productId).toBe('prod-1')
    })
  })

  describe('clearCart', () => {
    it('removes all items from the cart', async () => {
      const cart = useCartStore()
      cart.addToCart(makeProduct())
      await cart.clearCart()
      expect(cart.items).toHaveLength(0)
    })

    it('removes the cart key from localStorage', async () => {
      const cart = useCartStore()
      cart.saveToLocal()
      await cart.clearCart()
      expect(localStorage.getItem(LOCAL_KEY)).toBeNull()
    })
  })

  describe('loadCart', () => {
    it('merges guest items with items returned from the API', async () => {
      const cartApi = await import('@/api/cart')
      vi.mocked(cartApi.getCart).mockResolvedValueOnce({
        items: [makeCartItem({ productId: 'prod-2', productName: 'Server Item', quantity: 1 })],
      })
      const cart = useCartStore()
      cart.addToCart(makeProduct({ id: 'prod-1' }))
      await cart.loadCart()
      expect(cart.items).toHaveLength(2)
    })

    it('increments server quantity when the same product exists in the guest cart', async () => {
      const cartApi = await import('@/api/cart')
      vi.mocked(cartApi.getCart).mockResolvedValueOnce({
        items: [makeCartItem({ productId: 'prod-1', quantity: 2 })],
      })
      const cart = useCartStore()
      cart.addToCart(makeProduct({ id: 'prod-1' })) // guest qty: 1
      await cart.loadCart()
      expect(cart.items[0].quantity).toBe(3) // 2 (server) + 1 (guest)
    })

    it('clears the localStorage key after loading', async () => {
      const cartApi = await import('@/api/cart')
      vi.mocked(cartApi.getCart).mockResolvedValueOnce({ items: [] })
      localStorage.setItem(LOCAL_KEY, JSON.stringify([makeCartItem()]))
      const cart = useCartStore()
      await cart.loadCart()
      expect(localStorage.getItem(LOCAL_KEY)).toBeNull()
    })

    it('keeps guest items when the API call fails', async () => {
      const cartApi = await import('@/api/cart')
      vi.mocked(cartApi.getCart).mockRejectedValueOnce(new Error('Network error'))
      const cart = useCartStore()
      cart.addToCart(makeProduct({ id: 'prod-1' }))
      await cart.loadCart()
      expect(cart.items).toHaveLength(1)
    })
  })
})
