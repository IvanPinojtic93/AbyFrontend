import FiltersSidebar from '@/components/FiltersSidebar.vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

function mountSidebar(overrides: {
  availableTags?: string[]
  selectedTags?: Set<string>
  hasActiveFilters?: boolean
} = {}) {
  return mount(FiltersSidebar, {
    props: {
      availableTags: overrides.availableTags ?? ['electronics', 'clothing'],
      selectedTags: overrides.selectedTags ?? new Set<string>(),
      hasActiveFilters: overrides.hasActiveFilters ?? false,
    },
  })
}

describe('FiltersSidebar', () => {
  describe('tag buttons', () => {
    it('renders a button for each available tag', () => {
      const wrapper = mountSidebar({ availableTags: ['a', 'b', 'c'] })
      expect(wrapper.findAll('.tag-btn')).toHaveLength(3)
    })

    it('renders tag button labels', () => {
      const wrapper = mountSidebar({ availableTags: ['electronics'] })
      expect(wrapper.find('.tag-btn').text()).toBe('electronics')
    })

    it('applies active class to tags in selectedTags', () => {
      const wrapper = mountSidebar({
        availableTags: ['electronics', 'clothing'],
        selectedTags: new Set(['electronics']),
      })
      const btns = wrapper.findAll('.tag-btn')
      expect(btns[0].classes()).toContain('active')
      expect(btns[1].classes()).not.toContain('active')
    })

    it('emits toggle-tag with the tag name when a tag button is clicked', async () => {
      const wrapper = mountSidebar({ availableTags: ['electronics'] })
      await wrapper.find('.tag-btn').trigger('click')
      expect(wrapper.emitted('toggle-tag')?.[0][0]).toBe('electronics')
    })
  })

  describe('sort select', () => {
    it('defaults to name-asc', () => {
      const wrapper = mountSidebar()
      const select = wrapper.find('select').element as HTMLSelectElement
      expect(select.value).toBe('name-asc')
    })

    it('emits sort-change with sortBy and sortDesc when selection changes to price-asc', async () => {
      const wrapper = mountSidebar()
      await wrapper.find('select').setValue('price-asc')
      expect(wrapper.emitted('sort-change')?.[0][0]).toEqual({ sortBy: 'price', sortDesc: false })
    })

    it('emits sort-change with sortDesc true for desc options', async () => {
      const wrapper = mountSidebar()
      await wrapper.find('select').setValue('price-desc')
      expect(wrapper.emitted('sort-change')?.[0][0]).toEqual({ sortBy: 'price', sortDesc: true })
    })
  })

  describe('clear filters button', () => {
    it('is hidden when hasActiveFilters is false', () => {
      const wrapper = mountSidebar({ hasActiveFilters: false })
      expect(wrapper.find('.clear-btn').exists()).toBe(false)
    })

    it('is visible when hasActiveFilters is true', () => {
      const wrapper = mountSidebar({ hasActiveFilters: true })
      expect(wrapper.find('.clear-btn').exists()).toBe(true)
    })

    it('emits clear-filters when clicked', async () => {
      const wrapper = mountSidebar({ hasActiveFilters: true })
      await wrapper.find('.clear-btn').trigger('click')
      expect(wrapper.emitted('clear-filters')).toBeTruthy()
    })
  })
})
