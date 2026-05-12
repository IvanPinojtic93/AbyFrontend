import PaginationBar from '@/components/PaginationBar.vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

function mountPaginationBar(overrides: {
  modelValue?: number
  total?: number
  pageSize?: number
  hasActiveFilters?: boolean
} = {}) {
  return mount(PaginationBar, {
    props: {
      modelValue: overrides.modelValue ?? 1,
      total: overrides.total ?? 24,
      pageSize: overrides.pageSize ?? 12,
      hasActiveFilters: overrides.hasActiveFilters ?? false,
    },
  })
}

describe('PaginationBar', () => {
  describe('results count', () => {
    it('shows the total product count', () => {
      const wrapper = mountPaginationBar({ total: 42, pageSize: 12 })
      expect(wrapper.text()).toContain('42 products')
    })

    it('uses singular "product" for total of 1', () => {
      const wrapper = mountPaginationBar({ total: 1, pageSize: 12 })
      expect(wrapper.text()).toContain('1 product')
      expect(wrapper.text()).not.toContain('1 products')
    })

    it('appends "found" when hasActiveFilters is true', () => {
      const wrapper = mountPaginationBar({ hasActiveFilters: true })
      expect(wrapper.text()).toContain('found')
    })

    it('does not append "found" when hasActiveFilters is false', () => {
      const wrapper = mountPaginationBar({ hasActiveFilters: false })
      expect(wrapper.text()).not.toContain('found')
    })
  })

  describe('pagination controls', () => {
    it('hides pagination controls when total fits on one page', () => {
      const wrapper = mountPaginationBar({ total: 10, pageSize: 12 })
      expect(wrapper.find('.pagination').exists()).toBe(false)
    })

    it('shows pagination controls when total exceeds one page', () => {
      const wrapper = mountPaginationBar({ total: 30, pageSize: 12 })
      expect(wrapper.find('.pagination').exists()).toBe(true)
    })

    it('renders a button for each visible page (up to 5)', () => {
      // 10 pages total, current page 5 → visible pages 3-7
      const wrapper = mountPaginationBar({ total: 120, pageSize: 12, modelValue: 5 })
      const numbered = wrapper.findAll('.page-btn').filter(b => /^\d+$/.test(b.text()))
      expect(numbered.length).toBeLessThanOrEqual(5)
    })

    it('applies active class to the current page button', () => {
      const wrapper = mountPaginationBar({ total: 36, pageSize: 12, modelValue: 2 })
      const activeBtn = wrapper.find('.page-btn--active')
      expect(activeBtn.exists()).toBe(true)
      expect(activeBtn.text()).toBe('2')
    })

    it('disables the first and prev buttons on the first page', () => {
      const wrapper = mountPaginationBar({ total: 36, pageSize: 12, modelValue: 1 })
      const disabled = wrapper.findAll('.page-btn[disabled]')
      const labels = disabled.map(b => b.attributes('aria-label'))
      expect(labels).toContain('First page')
      expect(labels).toContain('Previous page')
    })

    it('disables the next and last buttons on the last page', () => {
      // 3 pages, on page 3
      const wrapper = mountPaginationBar({ total: 36, pageSize: 12, modelValue: 3 })
      const disabled = wrapper.findAll('.page-btn[disabled]')
      const labels = disabled.map(b => b.attributes('aria-label'))
      expect(labels).toContain('Next page')
      expect(labels).toContain('Last page')
    })

    it('emits update:modelValue with 1 when the first button is clicked', async () => {
      const wrapper = mountPaginationBar({ total: 36, pageSize: 12, modelValue: 2 })
      await wrapper.find('[aria-label="First page"]').trigger('click')
      expect(wrapper.emitted('update:modelValue')?.[0][0]).toBe(1)
    })

    it('emits update:modelValue with totalPages when the last button is clicked', async () => {
      const wrapper = mountPaginationBar({ total: 36, pageSize: 12, modelValue: 1 })
      await wrapper.find('[aria-label="Last page"]').trigger('click')
      expect(wrapper.emitted('update:modelValue')?.[0][0]).toBe(3)
    })

    it('emits update:modelValue decremented when the previous button is clicked', async () => {
      const wrapper = mountPaginationBar({ total: 36, pageSize: 12, modelValue: 2 })
      await wrapper.find('[aria-label="Previous page"]').trigger('click')
      expect(wrapper.emitted('update:modelValue')?.[0][0]).toBe(1)
    })

    it('emits update:modelValue incremented when the next button is clicked', async () => {
      const wrapper = mountPaginationBar({ total: 36, pageSize: 12, modelValue: 1 })
      await wrapper.find('[aria-label="Next page"]').trigger('click')
      expect(wrapper.emitted('update:modelValue')?.[0][0]).toBe(2)
    })

    it('emits update:modelValue with the page number when a numbered button is clicked', async () => {
      const wrapper = mountPaginationBar({ total: 36, pageSize: 12, modelValue: 1 })
      const allPageBtns = wrapper.findAll('.page-btn')
      const pageBtn2 = allPageBtns.find(b => b.text() === '2')
      await pageBtn2?.trigger('click')
      const emitted = wrapper.emitted('update:modelValue') as number[][]
      expect(emitted.some(([p]) => p === 2)).toBe(true)
    })
  })
})
