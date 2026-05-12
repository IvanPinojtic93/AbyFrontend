import type { CartItem } from '@/api/types'
import CartItemComponent from '@/components/CartItem.vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

function makeItem(overrides: Partial<CartItem> = {}): CartItem {
  return {
    productId: 'prod-1',
    productName: 'Widget',
    price: 9.99,
    quantity: 2,
    stockItemId: '00000001-0000-0000-0002-000000000000',
    ...overrides,
  }
}

function mountItem(item: CartItem, available: number | null = null) {
  return mount(CartItemComponent, { props: { item, available } })
}

describe('CartItem', () => {
  it('renders the product name', () => {
    const wrapper = mountItem(makeItem({ productName: 'Super Widget' }))
    expect(wrapper.text()).toContain('Super Widget')
  })

  it('renders the price per unit formatted to 2 decimal places', () => {
    const wrapper = mountItem(makeItem({ price: 5.5 }))
    expect(wrapper.text()).toContain('€5.50 each')
  })

  it('renders the correct subtotal (price * quantity)', () => {
    const wrapper = mountItem(makeItem({ price: 10, quantity: 3 }))
    expect(wrapper.text()).toContain('€30.00')
  })

  describe('stock badge', () => {
    it('shows stock count when available > 5', () => {
      const wrapper = mountItem(makeItem(), 10)
      const badge = wrapper.find('.stock-badge')
      expect(badge.exists()).toBe(true)
      expect(badge.text()).toContain('10 in stock')
    })

    it('applies the low class when 1 ≤ available ≤ 5', () => {
      const wrapper = mountItem(makeItem(), 3)
      expect(wrapper.find('.stock-badge').classes()).toContain('low')
    })

    it('applies the ok class when available > 5', () => {
      const wrapper = mountItem(makeItem(), 10)
      expect(wrapper.find('.stock-badge').classes()).toContain('ok')
    })

    it('applies the out class when available is 0', () => {
      const wrapper = mountItem(makeItem(), 0)
      expect(wrapper.find('.stock-badge').classes()).toContain('out')
    })

    it('shows "Out of stock" text when available is 0', () => {
      const wrapper = mountItem(makeItem(), 0)
      expect(wrapper.find('.stock-badge').text()).toBe('Out of stock')
    })

    it('does not render the stock badge when available is null', () => {
      const wrapper = mountItem(makeItem(), null)
      expect(wrapper.find('.stock-badge').exists()).toBe(false)
    })
  })

  describe('increment button', () => {
    it('is disabled when quantity equals available', () => {
      const wrapper = mountItem(makeItem({ quantity: 3 }), 3)
      const btn = wrapper.findAll('.qty-btn')[1]
      expect(btn.attributes('disabled')).toBeDefined()
    })

    it('is enabled when quantity is less than available', () => {
      const wrapper = mountItem(makeItem({ quantity: 2 }), 5)
      const btn = wrapper.findAll('.qty-btn')[1]
      expect(btn.attributes('disabled')).toBeUndefined()
    })

    it('is enabled when available is null (no stock limit)', () => {
      const wrapper = mountItem(makeItem({ quantity: 100 }), null)
      const btn = wrapper.findAll('.qty-btn')[1]
      expect(btn.attributes('disabled')).toBeUndefined()
    })
  })

  describe('emitted events', () => {
    it('emits updateQuantity with quantity - 1 when the minus button is clicked', async () => {
      const wrapper = mountItem(makeItem({ productId: 'prod-1', quantity: 3 }))
      await wrapper.findAll('.qty-btn')[0].trigger('click')
      expect(wrapper.emitted('updateQuantity')?.[0]).toEqual(['prod-1', 2])
    })

    it('emits increment with productId and current quantity when the plus button is clicked', async () => {
      const wrapper = mountItem(makeItem({ productId: 'prod-1', quantity: 3 }), 10)
      await wrapper.findAll('.qty-btn')[1].trigger('click')
      expect(wrapper.emitted('increment')?.[0]).toEqual(['prod-1', 3])
    })

    it('emits remove with the productId when the remove button is clicked', async () => {
      const wrapper = mountItem(makeItem({ productId: 'prod-1' }))
      await wrapper.find('.remove-btn').trigger('click')
      expect(wrapper.emitted('remove')?.[0]).toEqual(['prod-1'])
    })
  })
})
