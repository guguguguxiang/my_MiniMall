import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { MainLayout } from '../components/layout/MainLayout'
import LoginPage from '../pages/Auth/Login'
import CartPage from '../pages/Cart'
import CheckoutPage from '../pages/Checkout'
import HomePage from '../pages/Home'
import OrderListPage from '../pages/Order/OrderList'
import OrderSuccessPage from '../pages/Order/Success'
import ProductDetailPage from '../pages/Product'
import AddressPage from '../pages/Profile/Address'
import { ProtectedRoute } from './ProtectedRoute'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/orders" element={<OrderListPage />} />
            <Route path="/orders/success" element={<OrderSuccessPage />} />
            <Route path="/profile/address" element={<AddressPage />} />
          </Route>
        </Route>

        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
