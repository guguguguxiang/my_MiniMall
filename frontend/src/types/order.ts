export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled'

export interface OrderItem {
  id: number
  order_id: number
  product_id: number
  quantity: number
  price: number
  name: string
  images: string[]
}

export interface Order {
  id: number
  order_no: string
  user_id: number
  address_id: number
  total_price: number | string
  status: OrderStatus
  created_at: string
  updated_at: string
  items: OrderItem[]
}

export interface OrderListData {
  list: Order[]
}
