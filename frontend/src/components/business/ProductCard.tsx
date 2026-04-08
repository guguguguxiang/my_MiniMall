import { Link } from 'react-router-dom'
import type { SyntheticEvent } from 'react'
import type { Product } from '../../types/product'

interface ProductCardProps {
  product: Product
}

function getTagText(category: string): string {
  if (category.includes('新品')) {
    return '新品'
  }
  if (category.includes('特价')) {
    return '特价'
  }
  return '热销'
}

function getCoverImage(product: Product): string {
  if (product.images.length > 0) {
    return product.images[0]
  }

  const fallbackIndex = ((product.id - 1) % 4) + 1
  return `/product${fallbackIndex}.png`
}

function handleImageError(event: SyntheticEvent<HTMLImageElement>) {
  if (event.currentTarget.src.endsWith('/product1.png')) {
    return
  }

  event.currentTarget.src = '/product1.png'
}

export function ProductCard({ product }: ProductCardProps) {
  const imageUrl = getCoverImage(product)

  return (
    <Link
      to={`/product/${product.id}`}
      className="group overflow-hidden rounded-xl bg-white shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
    >
      <div className="aspect-square w-full overflow-hidden bg-gray-100">
        <img
          src={imageUrl}
          alt={product.name}
          onError={handleImageError}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      <div className="space-y-3 p-4">
        <span className="inline-flex rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600">
          {getTagText(product.category)}
        </span>

        <h3 className="truncate text-sm font-medium text-gray-900" title={product.name}>
          {product.name}
        </h3>

        <div className="flex items-end gap-2">
          <span className="text-lg font-bold text-red-600">¥ {Number(product.price)}</span>
          <span className="text-xs text-gray-400 line-through">
            ¥ {(Number(product.price) * 1.3).toFixed(0)}
          </span>
        </div>
      </div>
    </Link>
  )
}
