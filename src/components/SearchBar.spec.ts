import SearchBar from '@/components/SearchBar.vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

function mountSearchBar() {
  return mount(SearchBar)
}

describe('SearchBar', () => {
  it('renders the search input', () => {
    const wrapper = mountSearchBar()
    expect(wrapper.find('input[type="search"]').exists()).toBe(true)
  })

  it('starts with an empty input', () => {
    const wrapper = mountSearchBar()
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('')
  })

  it('emits search with the trimmed value after debounce when the user types', async () => {
    vi.useFakeTimers()
    const wrapper = mountSearchBar()
    await wrapper.find('input').setValue('  widget  ')
    vi.advanceTimersByTime(300)
    expect(wrapper.emitted('search')?.[0][0]).toBe('widget')
    vi.useRealTimers()
  })

  it('hides the clear button when the input is empty', () => {
    const wrapper = mountSearchBar()
    expect(wrapper.find('.search-clear-btn').exists()).toBe(false)
  })

  it('shows the clear button when the input has a value', async () => {
    const wrapper = mountSearchBar()
    await wrapper.find('input').setValue('something')
    expect(wrapper.find('.search-clear-btn').exists()).toBe(true)
  })

  it('clears the input and immediately emits search with empty string when clear is clicked', async () => {
    const wrapper = mountSearchBar()
    await wrapper.find('input').setValue('something')
    await wrapper.find('.search-clear-btn').trigger('click')
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('')
    const emitted = wrapper.emitted('search') as string[][]
    expect(emitted.at(-1)?.[0]).toBe('')
  })
})
