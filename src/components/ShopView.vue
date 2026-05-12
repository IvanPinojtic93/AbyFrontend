<script setup lang="ts">
import { useProductList } from '../composables/useProductList';
import FiltersSidebar from './FiltersSidebar.vue';
import PaginationBar from './PaginationBar.vue';
import ProductCard from './ProductCard.vue';
import SearchBar from './SearchBar.vue';

const {
  products, total, availableTags, loading, initialLoad, errorMsg,
  currentPage, selectedTags, hasActiveSidebarFilters, hasActiveFilters,
  onSearch, onSortChange, toggleTag, clearFilters,
} = useProductList()

const PAGE_SIZE = 12
</script>

<template>
  <div class="shop">
    <h2 class="shop-title">Products</h2>

    <div v-if="initialLoad && loading" class="state-msg">Loading products...</div>
    <p v-else-if="initialLoad && errorMsg" role="alert" class="error">{{ errorMsg }}</p>

    <template v-else>
      <SearchBar @search="onSearch" />

      <div class="shop-layout">
        <FiltersSidebar
          :available-tags="availableTags"
          :selected-tags="selectedTags"
          :has-active-filters="hasActiveSidebarFilters"
          @toggle-tag="toggleTag"
          @sort-change="onSortChange"
          @clear-filters="clearFilters"
        />

        <div class="products-area">
          <p v-if="errorMsg" role="alert" class="error">{{ errorMsg }}</p>

          <template v-else>
            <div v-if="loading" class="state-msg">Loading products...</div>

            <template v-else>
              <div v-if="total === 0" class="state-msg">No products match your search.</div>

              <div v-else class="grid">
                <ProductCard
                  v-for="product in products"
                  :key="product.id"
                  :product="product"
                  :selected-tags="selectedTags"
                  @toggle-tag="toggleTag"
                />
              </div>
            </template>

            <PaginationBar
              v-model="currentPage"
              :total="total"
              :page-size="PAGE_SIZE"
              :has-active-filters="hasActiveFilters"
            />
          </template>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped src="../styles/shop-view.css" />
