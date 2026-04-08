export interface CartItem {
  id: number
  product_id: number
  quantity: number
  name: string
  price: number
  image: string
  images: string[]
  subtotal: string
}

export interface CartData {
  list: CartItem[]
  totalPrice: string
}
