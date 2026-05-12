import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import CartPanel from '../components/CartPanel.vue'
import LoginForm from '../components/LoginForm.vue'
import OrderDetailView from '../components/OrderDetailView.vue'
import OrdersView from '../components/OrdersView.vue'
import ProductPage from '../components/ProductPage.vue'
import RegisterForm from '../components/RegisterForm.vue'
import ShopView from '../components/ShopView.vue'
import ThankYouView from '../components/ThankYouView.vue'
import { useAuthStore } from '../stores/auth'

export const routes = [
  { path: '/', name: 'shop', component: ShopView },
  { path: String.raw`/product/:id(\d+)`, name: 'product', component: ProductPage },
  { path: '/cart', name: 'cart', component: CartPanel },
  {
    path: '/orders',
    name: 'orders',
    component: OrdersView,
    meta: { requiresAuth: true },
  },
  {
    path: '/orders/:id',
    name: 'order-detail',
    component: OrderDetailView,
    meta: { requiresAuth: true },
  },
  {
    path: '/thank-you',
    name: 'thank-you',
    component: ThankYouView,
  },
  { path: '/login', name: 'login', component: LoginForm },
  { path: '/register', name: 'register', component: RegisterForm },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

export function createAppRouter(useHash = false) {
  const router = createRouter({
    history: useHash ? createWebHashHistory() : createWebHistory(),
    routes,
  })

  router.beforeEach((to) => {
    if (to.meta.requiresAuth) {
      const authStore = useAuthStore()
      if (!authStore.isAuthenticated) {
        return { name: 'login', query: { redirect: to.fullPath } }
      }
    }
  })

  return router
}

export default createAppRouter()

