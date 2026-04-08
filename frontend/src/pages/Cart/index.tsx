import { Trash2 } from 'lucide-react'
import { useCart } from '../../context/CartContext'
import type { CartItem } from '../../types/cart'
import { Link, useNavigate } from 'react-router-dom'

function getItemImage(item: CartItem): string {
  if (item.image) {
    return item.image
  }

  if (item.images.length > 0) {
    return item.images[0]
  }

  return '/product1.png'
}

function getDisplayName(item: CartItem): string {
  const index = ((item.product_id - 1) % 4) + 1
  return `商品${index}`
}

export default function CartPage() {
  const navigate = useNavigate()
  const { cartItems, totalAmount, loading, updateQuantity, removeItem } = useCart()

  const handleDecrease = async (item: CartItem) => {
    if (item.quantity <= 1) {
      return
    }

    await updateQuantity(item.id, item.quantity - 1)
  }

  const handleIncrease = async (item: CartItem) => {
    await updateQuantity(item.id, item.quantity + 1)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">我的购物车</h1>
          <span className="text-sm text-gray-500">共 {cartItems.length} 种商品</span>
        </div>

        {loading ? (
          <div className="py-10 text-center text-sm text-gray-500">购物车加载中...</div>
        ) : cartItems.length === 0 ? (
          <div className="py-14 text-center text-gray-500">
            <p className="text-sm">购物车还是空的，快去逛逛吧。</p>
            <Link to="/" className="mt-3 inline-block text-sm text-red-600 hover:text-red-500">
              去首页挑选商品
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {cartItems.map((item) => (
              <div key={item.id} className="flex gap-4 rounded-xl border border-gray-100 p-3">
                <img
                  src={getItemImage(item)}
                  alt={getDisplayName(item)}
                  onError={(event) => {
                    event.currentTarget.src = '/product1.png'
                  }}
                  className="h-24 w-24 rounded-lg bg-gray-100 object-cover"
                />

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <h3 className="truncate text-sm font-semibold text-gray-900">{getDisplayName(item)}</h3>
                    <p className="mt-1 text-sm text-red-600">¥ {Number(item.price)}</p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          void handleDecrease(item)
                        }}
                        disabled={item.quantity <= 1}
                        className="h-8 w-8 rounded-md border border-gray-200 text-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        -
                      </button>
                      <span className="w-6 text-center text-sm">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => {
                          void handleIncrease(item)
                        }}
                        className="h-8 w-8 rounded-md border border-gray-200 text-gray-700"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        void removeItem(item.id)
                      }}
                      className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                      删除
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <aside className="h-fit rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-gray-900">结算小计</h2>
        <div className="mt-4 flex items-end justify-between">
          <span className="text-sm text-gray-500">总价</span>
          <span className="text-2xl font-extrabold text-red-600">¥ {totalAmount.toFixed(2)}</span>
        </div>

        <button
          type="button"
          onClick={() => navigate('/checkout')}
          disabled={cartItems.length === 0}
          className="mt-6 w-full rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          去结算
        </button>
      </aside>
    </div>
  )
}
