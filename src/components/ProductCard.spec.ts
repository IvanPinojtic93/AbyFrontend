import type { CartItem, Product } from '@/api/types'
import ProductCard from '@/components/ProductCard.vue'
import { createAppRouter } from '@/router'
import { useCartStore } from '@/stores/cart'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { describe, expect, it } from 'vitest'

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: '42',
    name: 'Test Widget',
    description: 'A useful widget',
    price: 9.99,
    tags: ['electronics', 'gadgets'],
    isAvailable: true,
    stockItemId: '00000001-0000-0000-0002-000000000000',
    ...overrides,
  }
}

function mountCard(
  productOverrides: Partial<Product> = {},
  cartItems: CartItem[] = [],
  selectedTags = new Set<string>(),
) {
  const pinia = createPinia()
  setActivePinia(pinia)
  const cartStore = useCartStore()
  cartStore.items = cartItems
  const router = createAppRouter(true)
  return mount(ProductCard, {
    props: {
      product: makeProduct(productOverrides),
      selectedTags,
    },
    global: { plugins: [pinia, router] },
  })
}

describe('ProductCard', () => {
  it('renders the product name', () => {
    const wrapper = mountCard({ name: 'Super Widget' })
    expect(wrapper.text()).toContain('Super Widget')
  })

  it('renders the product description', () => {
    const wrapper = mountCard({ description: 'An amazing product' })
    expect(wrapper.text()).toContain('An amazing product')
  })

  it('renders the price formatted to 2 decimal places', () => {
    const wrapper = mountCard({ price: 12.5 })
    expect(wrapper.text()).toContain('€12.50')
  })

  it('renders all product tags', () => {
    const wrapper = mountCard({ tags: ['tag-a', 'tag-b', 'tag-c'] })
    expect(wrapper.text()).toContain('tag-a')
    expect(wrapper.text()).toContain('tag-b')
    expect(wrapper.text()).toContain('tag-c')
  })

  describe('sold-out banner', () => {
    it('shows the banner when isAvailable is false', () => {
      const wrapper = mountCard({ isAvailable: false })
      expect(wrapper.find('.sold-out-banner').exists()).toBe(true)
    })

    it('hides the banner when isAvailable is true', () => {
      const wrapper = mountCard({ isAvailable: true })
      expect(wrapper.find('.sold-out-banner').exists()).toBe(false)
    })
  })

  describe('in-cart badge', () => {
    it('shows the badge with the correct quantity when the product is in the cart', () => {
      const cartItems: CartItem[] = [{ productId: '42', productName: 'Test Widget', price: 9.99, quantity: 3, stockItemId: '00000001-0000-0000-0002-000000000000' }]
      const wrapper = mountCard({ id: '42' }, cartItems)
      const badge = wrapper.find('.in-cart-badge')
      expect(badge.exists()).toBe(true)
      expect(badge.text()).toContain('3')
    })

    it('hides the badge when the product is not in the cart', () => {
      const wrapper = mountCard({ id: '42' }, [])
      expect(wrapper.find('.in-cart-badge').exists()).toBe(false)
    })
  })

  describe('events', () => {
    it('navigates to the product page on card click', async () => {
      const pinia = createPinia()
      setActivePinia(pinia)
      const router = createAppRouter(true)
      await router.push('/')
      await router.isReady()
      const wrapper = mount(ProductCard, {
        props: { product: makeProduct({ id: '42' }), selectedTags: new Set<string>() },
        global: { plugins: [pinia, router] },
      })
      await wrapper.trigger('click')
      await flushPromises()
      expect(router.currentRoute.value.name).toBe('product')
      expect(router.currentRoute.value.params.id).toBe('42')
    })

    it('emits toggleTag with the tag name when a tag chip is clicked', async () => {
      const wrapper = mountCard({ tags: ['electronics'] })
      await wrapper.find('.tag-chip').trigger('click')
      expect(wrapper.emitted('toggleTag')?.[0][0]).toBe('electronics')
    })

    it('does not navigate when a tag chip is clicked (stopPropagation)', async () => {
      const pinia = createPinia()
      setActivePinia(pinia)
      const router = createAppRouter(true)
      await router.push('/')
      await router.isReady()
      const wrapper = mount(ProductCard, {
        props: { product: makeProduct({ id: '42' }), selectedTags: new Set<string>() },
        global: { plugins: [pinia, router] },
      })
      await wrapper.find('.tag-chip').trigger('click')
      await flushPromises()
      expect(router.currentRoute.value.name).toBe('shop')
    })
  })

  describe('tag chip active state', () => {
    it('applies the active class to tags present in selectedTags', () => {
      const wrapper = mountCard(
        { tags: ['electronics', 'gadgets'] },
        [],
        new Set(['electronics']),
      )
      const chips = wrapper.findAll('.tag-chip')
      expect(chips[0].classes()).toContain('active')
      expect(chips[1].classes()).not.toContain('active')
    })

    it('applies no active class when selectedTags is empty', () => {
      const wrapper = mountCard({ tags: ['electronics'] }, [], new Set())
      expect(wrapper.find('.tag-chip').classes()).not.toContain('active')
    })
  })
})
