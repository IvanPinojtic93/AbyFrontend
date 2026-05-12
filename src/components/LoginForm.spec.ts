import * as identityApi from '@/api/identity'
import LoginForm from '@/components/LoginForm.vue'
import { createAppRouter } from '@/router'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

vi.mock('@/api/identity', () => ({
  login: vi.fn(),
  register: vi.fn(),
  getProfile: vi.fn(),
  updateProfile: vi.fn(),
}))

vi.mock('@/api/cart', () => ({
  getCart: vi.fn().mockResolvedValue({ items: [] }),
  saveCart: vi.fn().mockResolvedValue(undefined),
  deleteCart: vi.fn().mockResolvedValue(undefined),
  checkout: vi.fn(),
  getMyOrders: vi.fn(),
}))

const mockLoginResponse = {
  accessToken: 'test-token',
  tokenType: 'Bearer',
  expiresIn: 3600,
  username: 'testuser',
  address: '123 Main St',
}

describe('LoginForm', () => {
  let pinia: ReturnType<typeof createPinia>
  let router: ReturnType<typeof createAppRouter>

  beforeEach(async () => {
    pinia = createPinia()
    setActivePinia(pinia)
    router = createAppRouter(true)
    await router.push('/login')
    await router.isReady()
    vi.clearAllMocks()
  })

  function mountForm() {
    return mount(LoginForm, {
      global: { plugins: [pinia, router] },
    })
  }

  it('renders the username input', () => {
    const wrapper = mountForm()
    expect(wrapper.find('#username').exists()).toBe(true)
  })

  it('renders the password input', () => {
    const wrapper = mountForm()
    expect(wrapper.find('#password').exists()).toBe(true)
  })

  it('renders an enabled submit button', () => {
    const wrapper = mountForm()
    const btn = wrapper.find('button[type="submit"]')
    expect(btn.exists()).toBe(true)
    expect(btn.attributes('disabled')).toBeUndefined()
  })

  it('calls the login API with the entered credentials on submit', async () => {
    vi.mocked(identityApi.login).mockResolvedValue(mockLoginResponse)
    const wrapper = mountForm()
    await wrapper.find('#username').setValue('testuser')
    await wrapper.find('#password').setValue('secret')
    await wrapper.find('form').trigger('submit')
    await vi.waitFor(() =>
      expect(identityApi.login).toHaveBeenCalledWith({
        username: 'testuser',
        password: 'secret',
      }),
    )
  })

  it('redirects to the shop route after a successful login', async () => {
    vi.mocked(identityApi.login).mockResolvedValue(mockLoginResponse)
    const pushSpy = vi.spyOn(router, 'push')
    const wrapper = mountForm()
    await wrapper.find('#username').setValue('testuser')
    await wrapper.find('#password').setValue('secret')
    await wrapper.find('form').trigger('submit')
    await vi.waitFor(() => expect(pushSpy).toHaveBeenCalledWith({ name: 'shop' }))
  })

  it('redirects to the ?redirect path when present after login', async () => {
    vi.mocked(identityApi.login).mockResolvedValue(mockLoginResponse)
    await router.push('/login?redirect=/orders')
    await router.isReady()
    const pushSpy = vi.spyOn(router, 'push')
    const wrapper = mountForm()
    await wrapper.find('#username').setValue('testuser')
    await wrapper.find('#password').setValue('secret')
    await wrapper.find('form').trigger('submit')
    await vi.waitFor(() => expect(pushSpy).toHaveBeenCalledWith('/orders'))
  })

  it('shows an error message when login fails', async () => {
    vi.mocked(identityApi.login).mockRejectedValue(new Error('Invalid credentials'))
    const wrapper = mountForm()
    await wrapper.find('#username').setValue('baduser')
    await wrapper.find('#password').setValue('wrongpass')
    await wrapper.find('form').trigger('submit')
    await vi.waitFor(() =>
      expect(wrapper.find('[role="alert"]').text()).toBe('Invalid credentials'),
    )
  })

  it('shows a generic error when the thrown value is not an Error', async () => {
    vi.mocked(identityApi.login).mockRejectedValue('unexpected')
    const wrapper = mountForm()
    await wrapper.find('#username').setValue('user')
    await wrapper.find('#password').setValue('pass')
    await wrapper.find('form').trigger('submit')
    await vi.waitFor(() =>
      expect(wrapper.find('[role="alert"]').text()).toBe('Login failed'),
    )
  })

  it('disables the submit button and shows loading text while the request is in flight', async () => {
    vi.mocked(identityApi.login).mockReturnValue(new Promise(() => {})) // never resolves
    const wrapper = mountForm()
    await wrapper.find('#username').setValue('testuser')
    await wrapper.find('#password').setValue('secret')
    wrapper.find('form').trigger('submit') // intentionally not awaited
    await nextTick()
    const btn = wrapper.find('button[type="submit"]')
    expect(btn.attributes('disabled')).toBeDefined()
    expect(btn.text()).toContain('Signing in')
  })

  it('clears any previous error message on a new submit attempt', async () => {
    vi.mocked(identityApi.login)
      .mockRejectedValueOnce(new Error('Wrong password'))
      .mockResolvedValueOnce(mockLoginResponse)
    const wrapper = mountForm()
    await wrapper.find('#username').setValue('user')
    await wrapper.find('#password').setValue('bad')
    await wrapper.find('form').trigger('submit')
    await vi.waitFor(() => expect(wrapper.find('[role="alert"]').exists()).toBe(true))
    await wrapper.find('form').trigger('submit')
    // After second submit starts, the error should be cleared
    await vi.waitFor(() => expect(wrapper.find('[role="alert"]').exists()).toBe(false))
  })
})
