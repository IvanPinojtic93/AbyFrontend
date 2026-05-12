import { computed, onMounted, ref, watch } from 'vue'
import { fetchProducts, fetchTags } from '../api/data'
import type { Product } from '../api/types'

export const PAGE_SIZE = 12

export function useProductList() {
  const products = ref<Product[]>([])
  const total = ref(0)
  const availableTags = ref<string[]>([])
  const loading = ref(true)
  const initialLoad = ref(true)
  const errorMsg = ref('')

  const searchQuery = ref('')
  const selectedTags = ref<Set<string>>(new Set())
  const sortParams = ref({ sortBy: 'name', sortDesc: false })
  const currentPage = ref(1)

  function onSearch(value: string): void {
    searchQuery.value = value
    if (currentPage.value === 1) loadProducts()
    else currentPage.value = 1
  }

  function onSortChange(params: { sortBy: string; sortDesc: boolean }): void {
    sortParams.value = params
    if (currentPage.value === 1) loadProducts()
    else currentPage.value = 1
  }

  function toggleTag(tag: string): void {
    if (selectedTags.value.has(tag)) selectedTags.value.delete(tag)
    else selectedTags.value.add(tag)
  }

  function clearFilters(): void {
    selectedTags.value.clear()
  }

  const hasActiveSidebarFilters = computed(() => selectedTags.value.size > 0)

  const hasActiveFilters = computed(
    () => searchQuery.value.trim() !== ''
      || selectedTags.value.size > 0
      || sortParams.value.sortBy !== 'name'
      || sortParams.value.sortDesc,
  )

  async function loadProducts(): Promise<void> {
    loading.value = true
    errorMsg.value = ''
    try {
      const response = await fetchProducts({
        search: searchQuery.value.trim() || undefined,
        tags: selectedTags.value.size > 0 ? [...selectedTags.value] : undefined,
        sortBy: sortParams.value.sortBy,
        sortDesc: sortParams.value.sortDesc,
        page: currentPage.value,
        pageSize: PAGE_SIZE,
      })
      products.value = response.products
      total.value = response.total
    } catch (e) {
      errorMsg.value = e instanceof Error ? e.message : 'Failed to load products'
    } finally {
      loading.value = false
      initialLoad.value = false
    }
  }

  async function loadTags(): Promise<void> {
    try {
      availableTags.value = await fetchTags()
    } catch {
      // tags are non-critical; silently ignore
    }
  }

  watch(currentPage, loadProducts)

  watch(selectedTags, () => {
    if (currentPage.value === 1) loadProducts()
    else currentPage.value = 1
  }, { deep: true })

  onMounted(() => {
    loadTags()
    loadProducts()
  })

  return {
    products,
    total,
    availableTags,
    loading,
    initialLoad,
    errorMsg,
    currentPage,
    selectedTags,
    hasActiveSidebarFilters,
    hasActiveFilters,
    onSearch,
    onSortChange,
    toggleTag,
    clearFilters,
  }
}
