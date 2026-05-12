// ── Identity service ────────────────────────────────────────────────────────

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
  username: string
  address: string
}

export interface RegisterRequest {
  username: string
  password: string
  email: string
  address: string
}

export type RegisterResponse = LoginResponse

export interface UserProfile {
  username: string
  address: string
}

export interface UpdateProfileRequest {
  username?: string
  password?: string
  address?: string
}

// ── Data service (product catalogue) ───────────────────────────────────────

export interface Product {
  id: string
  name: string
  description: string
  price: number
  tags: string[]
  isAvailable: boolean
  stockItemId: string
}

export interface ProductsResponse {
  products: Product[]
  total: number
  page: number
  pageSize: number
}

// ── Cart service ────────────────────────────────────────────────────────────

export interface CartItem {
  productId: string
  productName: string
  price: number
  quantity: number
  stockItemId: string
}

export type CartStatus = 'active' | 'purchased'

export interface Cart {
  id: string
  userId: string
  username: string
  items: CartItem[]
  status: CartStatus
  total: number
  placedAt: string
  deliveryAddress: string
}

export interface CheckoutRequest {
  items: CartItem[]
  deliveryAddress: string
}

export interface CheckoutResponse {
  orderId: string
}

export interface MyOrdersResponse {
  carts: Cart[]
}

// ── Orders service ──────────────────────────────────────────────────────────

export type OrderStatus = 'pending' | 'success' | 'failed'

export interface Order {
  id: string
  username: string
  status: OrderStatus
  total: number
  deliveryAddress: string
  items: CartItem[]
  createdAt: string
  updatedAt: string
}

export interface OrdersResponse {
  orders: Order[]
}

export interface OrderResponse extends Order {}

// ── Inventory service ────────────────────────────────────────────────────────

export interface InventoryResponse {
  stockItemId: string
  available: number
}

// ── Shared ──────────────────────────────────────────────────────────────────

export interface ApiError {
  message?: string
  detail?: string
}
