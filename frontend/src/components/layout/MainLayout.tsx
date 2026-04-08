import { Search, ShoppingCart, User } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'

export function MainLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { totalCount } = useCart()
  const [keyword, setKeyword] = useState<string>('')

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    setKeyword(params.get('q') ?? '')
  }, [location.search])

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = keyword.trim()

    if (!trimmed) {
      navigate('/')
      return
    }

    navigate(`/?q=${encodeURIComponent(trimmed)}`)
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
          <Link to="/" className="text-lg font-bold tracking-wide text-red-600">
            极客商城
          </Link>

          <form
            onSubmit={handleSearch}
            className="hidden w-full max-w-md items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-4 py-2 text-sm md:flex"
          >
            <Search className="h-4 w-4 text-gray-400" />
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="搜索商品（如：商品1）"
              className="w-full bg-transparent text-gray-700 outline-none placeholder:text-gray-400"
            />
          </form>

          <div className="flex items-center gap-5 text-gray-700">
            <Link to="/cart" className="relative flex items-center gap-1.5 text-sm transition-colors hover:text-red-600">
              <ShoppingCart className="h-5 w-5" />
              <span>购物车</span>
              {totalCount > 0 && (
                <span className="absolute -right-3 -top-2 inline-flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-semibold text-white">
                  {totalCount > 99 ? '99+' : totalCount}
                </span>
              )}
            </Link>
            <Link to="/profile/address" className="flex items-center gap-1.5 text-sm transition-colors hover:text-red-600">
              <User className="h-5 w-5" />
              <span>个人中心</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </main>

      <footer className="border-t border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} 极客商城 · All rights reserved.
        </div>
      </footer>
    </div>
  )
}
