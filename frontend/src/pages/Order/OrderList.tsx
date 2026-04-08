import { useEffect, useState } from 'react'
import type { Order, OrderListData, OrderStatus } from '../../types/order'
import { http } from '../../utils/http'

interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

function getStatusLabel(status: OrderStatus): string {
  if (status === 'pending') {
    return '待支付'
  }
  if (status === 'cancelled') {
    return '已取消'
  }
  if (status === 'paid') {
    return '已支付'
  }
  if (status === 'shipped') {
    return '已发货'
  }
  return '已完成'
}

function getStatusClass(status: OrderStatus): string {
  if (status === 'pending') {
    return 'bg-orange-50 text-orange-600'
  }
  if (status === 'cancelled') {
    return 'bg-gray-100 text-gray-500'
  }
  return 'bg-green-50 text-green-600'
}

export default function OrderListPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [cancelingId, setCancelingId] = useState<number | null>(null)

  const fetchOrders = async () => {
    setLoading(true)

    try {
      const response = await http.get<ApiResponse<OrderListData>>('/orders')
      setOrders(response.data.data.list)
    } catch (error) {
      console.error('获取订单失败', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void fetchOrders()
  }, [])

  const handleCancelOrder = async (orderId: number) => {
    setCancelingId(orderId)

    try {
      await http.put<ApiResponse<{ id: number; status: 'cancelled' }>>(`/orders/${orderId}/cancel`)
      await fetchOrders()
      alert('订单已取消')
    } catch (error: unknown) {
      const message =
        typeof error === 'object' &&
        error &&
        'response' in error &&
        (error as { response?: { data?: { message?: string } } }).response?.data?.message
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : '取消订单失败'

      alert(message)
    } finally {
      setCancelingId(null)
    }
  }

  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm">
      <h1 className="mb-4 text-xl font-bold text-gray-900">我的订单</h1>

      {loading ? (
        <p className="text-sm text-gray-500">订单加载中...</p>
      ) : orders.length === 0 ? (
        <p className="text-sm text-gray-500">暂无订单，先去下单吧。</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="rounded-xl border border-gray-200 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                <div className="text-sm text-gray-600">
                  <p>订单号：{order.order_no}</p>
                  <p className="mt-1">下单时间：{new Date(order.created_at).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClass(order.status)}`}>
                    {getStatusLabel(order.status)}
                  </span>
                  {order.status === 'pending' && (
                    <button
                      type="button"
                      disabled={cancelingId === order.id}
                      onClick={() => {
                        void handleCancelOrder(order.id)
                      }}
                      className="rounded-md border border-red-200 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {cancelingId === order.id ? '取消中...' : '取消订单'}
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-3 space-y-2">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between text-sm">
                    <span className="truncate text-gray-700">
                      商品{((item.product_id - 1) % 4) + 1} × {item.quantity}
                    </span>
                    <span className="font-medium text-gray-900">¥ {Number(item.price).toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex justify-end border-t border-gray-100 pt-3 text-sm font-bold text-red-600">
                总价：¥ {Number(order.total_price).toFixed(2)}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
