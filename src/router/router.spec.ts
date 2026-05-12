import { createAppRouter } from '@/router'
import { useAuthStore } from '@/stores/auth'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'

// Each test gets a fresh router instance (hash history — no real browser URL needed)
function makeRouter() {
  return createAppRouter(true)
}

describe('Router — route resolution', () => {
  let router: ReturnType<typeof makeRouter>

  beforeEach(() => {
    setActivePinia(createPinia())
    router = makeRouter()
  })

  it('resolves / to the shop route', async () => {
    await router.push('/')
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('shop')
  })

  it('resolves /cart to the cart route', async () => {
    await router.push('/cart')
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('cart')
  })

  it('resolves /login to the login route', async () => {
    await router.push('/login')
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('login')
  })

  it('resolves /register to the register route', async () => {
    await router.push('/register')
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('register')
  })

  it('resolves /thank-you to the thank-you route', async () => {
    await router.push('/thank-you')
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('thank-you')
  })

  it('resolves /product/:id with a numeric id', async () => {
    await router.push('/product/42')
    await router.isReady()
    expect(router.currentRoute.value.name).toBe('product')
    expect(router.currentRoute.value.params.id).toBe('42')
  })

  it('redirects unknown paths to /', async () => {
    await router.push('/this-does-not-exist')
    await router.isReady()
    expect(router.currentRoute.value.path).toBe('/')
  })
})

describe('Router — auth guard', () => {
  let router: ReturnType<typeof makeRouter>

  beforeEach(() => {
    setActivePinia(createPinia())
    router = makeRouter()
  })

  it('redirects unauthenticated user from /orders to /login', async () => {
    const auth = useAuthStore()
    auth.isAuthenticated = false

    await router.push('/orders')
    await router.isReady()

    expect(router.currentRoute.value.name).toBe('login')
  })

  it('preserves the intended destination as ?redirect query param', async () => {
    const auth = useAuthStore()
    auth.isAuthenticated = false

    await router.push('/orders')
    await router.isReady()

    expect(router.currentRoute.value.query.redirect).toBe('/orders')
  })

  it('preserves nested path in ?redirect for /orders/:id', async () => {
    const auth = useAuthStore()
    auth.isAuthenticated = false

    await router.push('/orders/99')
    await router.isReady()

    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.query.redirect).toBe('/orders/99')
  })

  it('allows authenticated user to access /orders', async () => {
    const auth = useAuthStore()
    auth.isAuthenticated = true

    await router.push('/orders')
    await router.isReady()

    expect(router.currentRoute.value.name).toBe('orders')
  })

  it('allows authenticated user to access /orders/:id', async () => {
    const auth = useAuthStore()
    auth.isAuthenticated = true

    await router.push('/orders/99')
    await router.isReady()

    expect(router.currentRoute.value.name).toBe('order-detail')
    expect(router.currentRoute.value.params.id).toBe('99')
  })

  it('does not block unauthenticated access to public routes', async () => {
    const auth = useAuthStore()
    auth.isAuthenticated = false

    for (const path of ['/', '/cart', '/login', '/register', '/thank-you']) {
      await router.push(path)
      await router.isReady()
      expect(router.currentRoute.value.path).toBe(path)
    }
  })
})
