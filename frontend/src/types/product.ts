export interface Product {
  id: number
  name: string
  description: string | null
  price: number
  stock: number
  images: string[]
  category: string
  created_at: string
  updated_at: string
}

export interface ProductListData {
  list: Product[]
  total: number
  page: number
  pageSize: number
}
