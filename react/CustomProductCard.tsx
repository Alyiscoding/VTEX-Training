import React, { useState } from 'react'
import { useProduct } from 'vtex.product-context'

export interface ProductCardProps {
  product?: {
    productId: string
    productName: string
    brand: string
    linkText: string
    items: Array<{
      itemId: string
      name: string
      images: Array<{
        imageUrl: string
        imageText?: string
      }>
      sellers: Array<{
        sellerId: string
        commertialOffer: {
          Price: number
          ListPrice: number
          AvailableQuantity: number
          IsAvailable: boolean
        }
      }>
    }>
  }
}

export const CustomProductCard: React.FC<ProductCardProps> = ({ product: propProduct }) => {
  const productContext = useProduct()
  const product = propProduct || productContext?.product

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isImageHovered, setIsImageHovered] = useState(false)
  const [isButtonHovered, setIsButtonHovered] = useState(false)

  if (!product || !product.items || product.items.length === 0) {
    return null
  }

  const sku = product.items[0]
  const image = sku.images?.[0]?.imageUrl || 'https://via.placeholder.com/300'
  const seller = sku.sellers?.[0]
  const offer = seller?.commertialOffer
  const price = offer?.Price ?? 0
  const listPrice = offer?.ListPrice ?? 0
  const isAvailable = offer?.IsAvailable && offer.AvailableQuantity > 0
  const discount = listPrice > price ? Math.round(((listPrice - price) / listPrice) * 100) : 0

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isAvailable || loading) return

    setLoading(true)
    try {
      const response = await fetch('/api/checkout/pub/orderForm/items/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          orderItems: [
            {
              id: sku.itemId,
              quantity: 1,
              seller: seller?.sellerId || '1',
            },
          ],
        }),
      })

      if (response.ok) {
        setSuccess(true)
        setTimeout(() => setSuccess(false), 2000)
        if (window.dispatchEvent) {
          window.dispatchEvent(new CustomEvent('addToCart'))
        }
      } else {
        window.location.href = `/checkout/cart/add?sku=${sku.itemId}&qty=1&seller=${seller?.sellerId || '1'}`
      }
    } catch (err) {
      console.error('Error adding to cart:', err)
      window.location.href = `/checkout/cart/add?sku=${sku.itemId}&qty=1&seller=${seller?.sellerId || '1'}`
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        background: 'rgba(30, 41, 59, 0.7)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '12px',
        padding: '16px',
        width: '280px',
        boxSizing: 'border-box',
        boxShadow: isHovered ? '0 8px 30px rgba(0, 0, 0, 0.25)' : '0 4px 20px rgba(0, 0, 0, 0.15)',
        transform: isHovered ? 'translateY(-5px)' : 'translateY(0)',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        cursor: 'pointer',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => {
        window.location.href = `/${product.linkText}/p`
      }}
    >
      {/* Image with discount badge */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '220px',
          borderRadius: '8px',
          overflow: 'hidden',
          backgroundColor: '#0f172a',
        }}
      >
        <img
          src={image}
          alt={sku.name || product.productName}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            transform: isImageHovered ? 'scale(1.08)' : 'scale(1)',
            transition: 'transform 0.5s ease',
          }}
          onMouseEnter={() => setIsImageHovered(true)}
          onMouseLeave={() => setIsImageHovered(false)}
        />
        {discount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '10px',
              left: '10px',
              backgroundColor: '#EF4444',
              color: '#FFFFFF',
              fontSize: '11px',
              fontWeight: 700,
              padding: '4px 8px',
              borderRadius: '20px',
            }}
          >
            -{discount}% OFF
          </span>
        )}
      </div>

      {/* Brand & Name */}
      <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#94A3B8', marginTop: '12px', letterSpacing: '0.05em' }}>
        {product.brand}
      </span>
      <h4
        style={{
          fontSize: '15px',
          fontWeight: 600,
          color: '#F8FAFC',
          margin: '4px 0 12px 0',
          height: '40px',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
        }}
      >
        {product.productName}
      </h4>

      {/* Price section */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '16px' }}>
        {price > 0 ? (
          <>
            <span style={{ fontSize: '18px', fontWeight: 700, color: '#F59E0B' }}>
              ${price.toFixed(2)}
            </span>
            {listPrice > price && (
              <span style={{ fontSize: '13px', textDecoration: 'line-through', color: '#64748B' }}>
                ${listPrice.toFixed(2)}
              </span>
            )}
          </>
        ) : (
          <span style={{ fontSize: '16px', fontWeight: 700, color: '#10B981' }}>Free / Sample</span>
        )}
      </div>

      {/* Action Button */}
      <button
        onClick={handleAddToCart}
        disabled={!isAvailable || loading}
        onMouseEnter={() => setIsButtonHovered(true)}
        onMouseLeave={() => setIsButtonHovered(false)}
        style={{
          width: '100%',
          padding: '10px',
          borderRadius: '8px',
          border: 'none',
          backgroundColor: !isAvailable ? '#475569' : success ? '#10B981' : isButtonHovered ? '#B45309' : '#D97706',
          color: !isAvailable ? '#94A3B8' : '#FFFFFF',
          fontWeight: 600,
          fontSize: '13px',
          cursor: !isAvailable || loading ? 'default' : 'pointer',
          transition: 'background-color 0.2s ease',
          boxShadow: !isAvailable ? 'none' : '0 4px 10px rgba(217, 119, 6, 0.3)',
        }}
      >
        {loading ? 'Adding...' : success ? '✓ Added' : isAvailable ? 'Add to Cart' : 'Out of Stock'}
      </button>
    </div>
  )
}

export default CustomProductCard
