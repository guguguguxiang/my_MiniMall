import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import type { Address, AddressListData } from '../../types/address'
import { http } from '../../utils/http'

interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { cartItems, totalAmount, fetchCart } = useCart()
  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [submitting, setSubmitting] = useState<boolean>(false)

  useEffect(() => {
    const fetchAddresses = async () => {
      setLoading(true)

      try {
        const response = await http.get<ApiResponse<AddressListData>>('/addresses')
        const list = response.data.data.list
        setAddresses(list)

        if (list.length > 0) {
          const defaultAddress = list.find((item) => item.is_default)
          setSelectedAddressId(defaultAddress ? defaultAddress.id : list[0].id)
        }
      } catch (error) {
        console.error('获取地址失败', error)
      } finally {
        setLoading(false)
      }
    }

    void fetchAddresses()
  }, [])

  const selectedCartIds = useMemo<number[]>(() => cartItems.map((item) => item.id), [cartItems])

  const handleCreateOrder = async () => {
    if (selectedCartIds.length === 0) {
      alert('购物车为空，无法结算')
      return
    }

    if (!selectedAddressId) {
      alert('请先选择收货地址')
      return
    }

    setSubmitting(true)

    try {
      await http.post<ApiResponse<{ id: number }>>('/orders', {
        address_id: selectedAddressId,
        cart_item_ids: selectedCartIds,
      })

      await fetchCart()
      alert('下单成功')
      navigate('/orders/success')
    } catch (error: unknown) {
      const message =
        typeof error === 'object' &&
        error &&
        'response' in error &&
        (error as { response?: { data?: { message?: string } } }).response?.data?.message
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : '下单失败，请稍后重试'

      alert(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-lg font-bold text-gray-900">选择收货地址</h1>
          <Link to="/profile/address" className="text-sm text-red-600 hover:text-red-500">
            管理地址
          </Link>
        </div>

        {loading ? (
          <div className="text-sm text-gray-500">地址加载中...</div>
        ) : addresses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-4 text-sm text-gray-600">
            暂无收货地址，请前往个人中心添加。
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {addresses.map((address) => {
              const active = selectedAddressId === address.id

              return (
                <button
                  type="button"
                  key={address.id}
                  onClick={() => setSelectedAddressId(address.id)}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    active
                      ? 'border-red-500 bg-red-50 ring-1 ring-red-400'
                      : 'border-gray-200 bg-white hover:border-red-300'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                    <span>{address.name}</span>
                    <span className="text-gray-500">{address.phone}</span>
                    {address.is_default && (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs text-red-600">默认</span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-gray-600">
                    {address.province}
                    {address.city}
                    {address.district}
                    {address.detail}
                  </p>
                </button>
              )
            })}
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-gray-900">商品清单</h2>

        {cartItems.length === 0 ? (
          <p className="text-sm text-gray-500">购物车为空，请先添加商品。</p>
        ) : (
          <div className="space-y-3">
            {cartItems.map((item) => (
              <div key={item.id} className="flex items-center gap-4 rounded-xl border border-gray-100 p-3">
                <img
                  src={item.image || item.images[0] || '/product1.png'}
                  alt={item.name}
                  onError={(event) => {
                    event.currentTarget.src = '/product1.png'
                  }}
                  className="h-16 w-16 rounded-lg bg-gray-100 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-medium text-gray-900">{item.name}</h3>
                  <p className="mt-1 text-xs text-gray-500">单价：¥ {Number(item.price).toFixed(2)}</p>
                </div>
                <div className="text-sm text-gray-600">x {item.quantity}</div>
                <div className="text-sm font-semibold text-red-600">
                  ¥ {(Number(item.price) * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-semibold text-gray-900">价格汇总</h2>
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center justify-between">
            <span>商品总价</span>
            <span>¥ {totalAmount.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>运费</span>
            <span>¥ 0.00</span>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-base font-bold text-gray-900">
            <span>实付金额</span>
            <span className="text-red-600">¥ {totalAmount.toFixed(2)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            void handleCreateOrder()
          }}
          disabled={submitting || cartItems.length === 0}
          className="mt-5 w-full rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? '提交中...' : '提交订单'}
        </button>
      </section>
    </div>
  )
}
