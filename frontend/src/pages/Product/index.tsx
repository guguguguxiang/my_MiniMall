import { useEffect, type SyntheticEvent, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import type { Product, ProductListData } from '../../types/product'
import { http } from '../../utils/http'

interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

function handleImageError(event: SyntheticEvent<HTMLImageElement>) {
  if (event.currentTarget.src.endsWith('/product1.png')) {
    return
  }

  event.currentTarget.src = '/product1.png'
}

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { addToCart } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [displayNo, setDisplayNo] = useState<number>(1)
  const [loading, setLoading] = useState<boolean>(false)
  const [submitting, setSubmitting] = useState<boolean>(false)

  useEffect(() => {
    if (!id) {
      return
    }

    const fetchProductDetail = async () => {
      setLoading(true)

      try {
        const [detailRes, listRes] = await Promise.all([
          http.get<ApiResponse<Product>>(`/products/${id}`),
          http.get<ApiResponse<ProductListData>>('/products'),
        ])

        const current = detailRes.data.data
        setProduct(current)

        const topProducts = listRes.data.data.list.slice(0, 4)
        const index = topProducts.findIndex((item) => item.id === current.id)
        setDisplayNo(index >= 0 ? index + 1 : 1)
      } catch (error) {
        console.error('获取商品详情失败', error)
      } finally {
        setLoading(false)
      }
    }

    void fetchProductDetail()
  }, [id])

  const handleAddToCart = async () => {
    if (!product) {
      return
    }

    setSubmitting(true)
    const success = await addToCart(product.id, 1)
    setSubmitting(false)

    if (success) {
      alert('已加入购物车')
    }
  }

  if (loading) {
    return <div className="py-10 text-center text-sm text-gray-500">详情加载中...</div>
  }

  if (!product) {
    return <div className="py-10 text-center text-sm text-gray-500">商品不存在</div>
  }

  const displayName = `商品${displayNo}`
  const imageUrl = `/product${displayNo}.png`

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
        <img
          src={imageUrl}
          alt={displayName}
          onError={handleImageError}
          className="aspect-video h-full w-full object-cover"
        />
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">{displayName}</h1>
        <p className="mt-4 leading-7 text-gray-600">{product.description ?? '暂无商品描述'}</p>

        <div className="mt-6 space-y-2">
          <p className="text-4xl font-extrabold text-red-600">¥ {Number(product.price)}</p>
          <p className="text-sm text-gray-500">当前库存：{product.stock}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            void handleAddToCart()
          }}
          disabled={submitting}
          className="mt-8 w-full rounded-xl bg-red-600 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? '加入中...' : '加入购物车'}
        </button>
      </div>
    </div>
  )
}
