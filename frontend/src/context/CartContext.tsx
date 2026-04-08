import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import { useAuth } from './AuthContext'
import { http } from '../utils/http'
import type { CartData, CartItem } from '../types/cart'

interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

interface CartContextValue {
  cartItems: CartItem[]
  totalAmount: number
  totalCount: number
  loading: boolean
  fetchCart: () => Promise<void>
  addToCart: (productId: number, quantity?: number) => Promise<boolean>
  updateQuantity: (cartId: number, quantity: number) => Promise<boolean>
  removeItem: (cartId: number) => Promise<boolean>
}

const CartContext = createContext<CartContextValue | undefined>(undefined)

function getErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response
    const message = response?.data?.message

    if (message) {
      return message
    }
  }

  return '请求失败，请稍后重试'
}

export function CartProvider({ children }: PropsWithChildren) {
  const { token } = useAuth()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [totalAmount, setTotalAmount] = useState<number>(0)
  const [totalCount, setTotalCount] = useState<number>(0)
  const [loading, setLoading] = useState<boolean>(false)

  const syncSummary = useCallback((list: CartItem[], totalPrice?: string) => {
    setCartItems(list)
    setTotalCount(list.reduce((sum, item) => sum + item.quantity, 0))

    if (totalPrice) {
      setTotalAmount(Number(totalPrice))
      return
    }

    const sum = list.reduce((acc, item) => acc + Number(item.price) * item.quantity, 0)
    setTotalAmount(sum)
  }, [])

  const clearCart = useCallback(() => {
    setCartItems([])
    setTotalAmount(0)
    setTotalCount(0)
  }, [])

  const fetchCart = useCallback(async () => {
    if (!token) {
      clearCart()
      return
    }

    setLoading(true)

    try {
      const response = await http.get<ApiResponse<CartData>>('/cart')
      const normalizedList = response.data.data.list.map((item) => ({
        ...item,
        name: `商品${((item.product_id - 1) % 4) + 1}`,
      }))
      syncSummary(normalizedList, response.data.data.totalPrice)
    } catch (error) {
      console.error('获取购物车失败', error)
    } finally {
      setLoading(false)
    }
  }, [clearCart, syncSummary, token])

  const addToCart = useCallback(
    async (productId: number, quantity: number = 1) => {
      if (!token) {
        alert('请先登录后再加入购物车')
        window.location.href = '/login'
        return false
      }

      try {
        await http.post<ApiResponse<unknown>>('/cart', {
          product_id: productId,
          quantity,
        })
        await fetchCart()
        return true
      } catch (error) {
        alert(getErrorMessage(error))
        return false
      }
    },
    [fetchCart, token],
  )

  const updateQuantity = useCallback(
    async (cartId: number, quantity: number) => {
      if (!token) {
        alert('请先登录')
        window.location.href = '/login'
        return false
      }

      try {
        await http.put<ApiResponse<unknown>>(`/cart/${cartId}`, { quantity })
        await fetchCart()
        return true
      } catch (error) {
        alert(getErrorMessage(error))
        return false
      }
    },
    [fetchCart, token],
  )

  const removeItem = useCallback(
    async (cartId: number) => {
      if (!token) {
        alert('请先登录')
        window.location.href = '/login'
        return false
      }

      try {
        await http.delete<ApiResponse<unknown>>(`/cart/${cartId}`)
        await fetchCart()
        return true
      } catch (error) {
        alert(getErrorMessage(error))
        return false
      }
    },
    [fetchCart, token],
  )

  useEffect(() => {
    void fetchCart()
  }, [fetchCart])

  const value = useMemo<CartContextValue>(
    () => ({
      cartItems,
      totalAmount,
      totalCount,
      loading,
      fetchCart,
      addToCart,
      updateQuantity,
      removeItem,
    }),
    [addToCart, cartItems, fetchCart, loading, removeItem, totalAmount, totalCount, updateQuantity],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }

  return context
}
