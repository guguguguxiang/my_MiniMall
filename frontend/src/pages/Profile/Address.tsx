import { useEffect, useState, type FormEvent } from 'react'
import type { AddAddressPayload, Address, AddressListData } from '../../types/address'
import { http } from '../../utils/http'

interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

const initialForm: AddAddressPayload = {
  name: '',
  phone: '',
  province: '',
  city: '',
  district: '',
  detail: '',
  is_default: false,
}

export default function AddressPage() {
  const [form, setForm] = useState<AddAddressPayload>(initialForm)
  const [addresses, setAddresses] = useState<Address[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [submitting, setSubmitting] = useState<boolean>(false)

  const fetchAddresses = async () => {
    setLoading(true)

    try {
      const response = await http.get<ApiResponse<AddressListData>>('/addresses')
      setAddresses(response.data.data.list)
    } catch (error) {
      console.error('获取地址列表失败', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void fetchAddresses()
  }, [])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setSubmitting(true)

    try {
      await http.post<ApiResponse<Address>>('/addresses', form)
      alert('地址添加成功')
      setForm(initialForm)
      await fetchAddresses()
    } catch (error: unknown) {
      const message =
        typeof error === 'object' &&
        error &&
        'response' in error &&
        (error as { response?: { data?: { message?: string } } }).response?.data?.message
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : '地址保存失败'

      alert(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h1 className="mb-4 text-lg font-bold text-gray-900">新增收货地址</h1>

        <form className="space-y-3" onSubmit={handleSubmit}>
          <input
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            placeholder="收货人"
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-red-400"
            required
          />
          <input
            value={form.phone}
            onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
            placeholder="手机号"
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-red-400"
            required
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              value={form.province}
              onChange={(event) => setForm((prev) => ({ ...prev, province: event.target.value }))}
              placeholder="省"
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-red-400"
              required
            />
            <input
              value={form.city}
              onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))}
              placeholder="市"
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-red-400"
              required
            />
            <input
              value={form.district}
              onChange={(event) => setForm((prev) => ({ ...prev, district: event.target.value }))}
              placeholder="区"
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-red-400"
              required
            />
          </div>
          <textarea
            value={form.detail}
            onChange={(event) => setForm((prev) => ({ ...prev, detail: event.target.value }))}
            placeholder="详细地址"
            className="h-24 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-red-400"
            required
          />

          <label className="inline-flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.is_default}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  is_default: event.target.checked,
                }))
              }
            />
            设为默认地址
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? '保存中...' : '保存地址'}
          </button>
        </form>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-gray-900">地址列表</h2>

        {loading ? (
          <p className="text-sm text-gray-500">地址加载中...</p>
        ) : addresses.length === 0 ? (
          <p className="text-sm text-gray-500">暂无地址，请先添加。</p>
        ) : (
          <div className="space-y-3">
            {addresses.map((address) => (
              <div key={address.id} className="rounded-xl border border-gray-200 p-4">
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
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
