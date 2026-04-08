import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../../components/business/ProductCard'
import type { Product, ProductListData } from '../../types/product'
import { http } from '../../utils/http'

interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

const MAX_REAL_PRODUCTS = 4
const TOTAL_SLOTS = 8

export default function HomePage() {
  const [searchParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState<boolean>(false)

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true)

      try {
        const response = await http.get<ApiResponse<ProductListData>>('/products')
        setProducts(response.data.data.list)
      } catch (error) {
        console.error('获取商品列表失败', error)
      } finally {
        setLoading(false)
      }
    }

    void fetchProducts()
  }, [])

  const keyword = (searchParams.get('q') ?? '').trim().toLowerCase()

  const normalizedProducts = useMemo<Product[]>(() => {
    return products.slice(0, MAX_REAL_PRODUCTS).map((item, index) => ({
      ...item,
      name: `商品${index + 1}`,
      images: [`/product${index + 1}.png`],
    }))
  }, [products])

  const displayProducts = useMemo<Product[]>(() => {
    if (!keyword) {
      return normalizedProducts
    }

    return normalizedProducts.filter((item) => {
      const searchableText = `${item.name} ${item.description ?? ''} ${item.category}`.toLowerCase()
      return searchableText.includes(keyword)
    })
  }, [keyword, normalizedProducts])

  const comingSoonCount = keyword ? 0 : Math.max(TOTAL_SLOTS - displayProducts.length, 0)

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-zinc-900 via-red-700 to-orange-500 px-6 py-10 text-white shadow-md">
        <p className="text-sm tracking-widest text-red-100">编程导航会员首发</p>
        <h2 className="mt-3 text-3xl font-bold leading-tight md:text-4xl">限时特惠 ¥199</h2>
        <p className="mt-3 text-sm text-red-100 md:text-base">精品课程 + 项目实战 + 社群答疑，助你高效成长。</p>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">新品首发</h2>
          {keyword && <span className="text-sm text-gray-500">搜索：{searchParams.get('q')}</span>}
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-gray-500">商品加载中...</div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-6 md:grid-cols-3 lg:grid-cols-4">
              {displayProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}

              {Array.from({ length: comingSoonCount }).map((_, index) => (
                <div
                  key={`coming-soon-${index}`}
                  className="overflow-hidden rounded-xl bg-white shadow-sm"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-gray-100">
                    <img
                      src="/product4.png"
                      alt="敬请期待"
                      className="h-full w-full object-cover opacity-55"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20 text-lg font-semibold text-white">
                      敬请期待
                    </div>
                  </div>

                  <div className="space-y-3 p-4">
                    <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-500">
                      即将上架
                    </span>
                    <h3 className="truncate text-sm font-medium text-gray-700">敬请期待</h3>
                    <div className="text-lg font-bold text-gray-400">--</div>
                  </div>
                </div>
              ))}
            </div>

            {!loading && keyword && displayProducts.length === 0 && (
              <div className="rounded-xl border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-500">
                没有找到匹配商品，请尝试搜索“商品1 / 商品2”。
              </div>
            )}
          </>
        )}
      </section>
    </div>
  )
}
