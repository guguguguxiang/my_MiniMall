import { CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function OrderSuccessPage() {
  return (
    <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
      <CheckCircle2 className="mx-auto h-14 w-14 text-green-500" />
      <h1 className="mt-4 text-2xl font-bold text-gray-900">下单成功</h1>
      <p className="mt-2 text-sm text-gray-600">订单已创建，感谢你的支持。</p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          to="/orders"
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
        >
          查看订单详情
        </Link>
        <Link
          to="/"
          className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:border-red-200 hover:text-red-600"
        >
          返回首页继续逛
        </Link>
      </div>
    </div>
  )
}
