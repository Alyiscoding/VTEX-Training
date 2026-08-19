import React, { useState, useEffect } from 'react'

interface SKU {
  itemId: string
  name: string
  images: Array<{
    imageUrl: string
  }>
  sellers: Array<{
    sellerId: string
    commertialOffer: {
      Price: number
      ListPrice: number
      AvailableQuantity: number
      IsAvailable: boolean
      PriceValidUntil?: string
    }
  }>
}

interface Product {
  productId: string
  productName: string
  brand: string
  productReference: string
  description: string
  categories: string[]
  items: SKU[]
}

const getProductSlug = () => {
  if (typeof window === 'undefined') return ''
  const path = window.location.pathname
  const segments = path.split('/').filter(Boolean)
  const pIndex = segments.indexOf('p')
  if (pIndex > 0) {
    return segments[pIndex - 1]
  }
  return segments[0] || ''
}

export const CustomProductDetails: React.FC = () => {
  const [product, setProduct] = useState<Product | null>(null)
  const [selectedSku, setSelectedSku] = useState<SKU | null>(null)
  const [selectedImage, setSelectedImage] = useState<string>('')
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [cartLoading, setCartLoading] = useState(false)
  const [cartSuccess, setCartSuccess] = useState(false)

  const slug = getProductSlug()

  useEffect(() => {
    if (!slug) {
      setLoading(false)
      setError('Product not found in this path')
      return
    }

    const fetchProduct = async () => {
      try {
        const response = await fetch(`/_v/api/saphire/products/slug/${slug}`)
        if (!response.ok) {
          throw new Error('Failed to fetch product details')
        }
        const data = await response.json()
        if (data && !data.error) {
          setProduct(data)
          if (data.items && data.items.length > 0) {
            setSelectedSku(data.items[0])
            if (data.items[0].images && data.items[0].images.length > 0) {
              setSelectedImage(data.items[0].images[0].imageUrl)
            }
          }
        } else {
          setError(data.message || 'Product lookup failed')
        }
      } catch (err) {
        setError((err as any).message || 'Error occurred while loading product')
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [slug])

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px', color: '#94A3B8' }}>
        <h3>Loading premium product details...</h3>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '300px', color: '#EF4444' }}>
        <h3>🚫 Look up Failed</h3>
        <p style={{ color: '#94A3B8', marginTop: '8px' }}>{error || 'Could not load product information'}</p>
        <button
          onClick={() => window.location.reload()}
          style={{ backgroundColor: '#D97706', border: 'none', color: 'white', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', marginTop: '16px' }}
        >
          Retry
        </button>
      </div>
    )
  }

  const currentSku = selectedSku || product.items[0]
  const seller = currentSku.sellers?.[0]
  const offer = seller?.commertialOffer
  const price = offer?.Price ?? 0
  const listPrice = offer?.ListPrice ?? 0
  const isAvailable = offer?.IsAvailable && offer.AvailableQuantity > 0
  const discount = listPrice > price ? Math.round(((listPrice - price) / listPrice) * 100) : 0

  const handleAddToCart = async () => {
    if (!isAvailable || cartLoading) return

    setCartLoading(true)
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
              id: currentSku.itemId,
              quantity: quantity,
              seller: seller?.sellerId || '1',
            },
          ],
        }),
      })

      if (response.ok) {
        setCartSuccess(true)
        setTimeout(() => setCartSuccess(false), 2000)
        if (window.dispatchEvent) {
          window.dispatchEvent(new CustomEvent('addToCart'))
        }
      } else {
        window.location.href = `/checkout/cart/add?sku=${currentSku.itemId}&qty=${quantity}&seller=${seller?.sellerId || '1'}`
      }
    } catch (err) {
      console.error(err)
      window.location.href = `/checkout/cart/add?sku=${currentSku.itemId}&qty=${quantity}&seller=${seller?.sellerId || '1'}`
    } finally {
      setCartLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px 16px', color: '#F8FAFC' }}>
      {/* Breadcrumb back to home */}
      <div style={{ marginBottom: '24px', fontSize: '13px', color: '#64748B' }}>
        <a href="/" style={{ color: '#94A3B8', textDecoration: 'none' }}>Home</a> /{' '}
        <span style={{ color: '#F8FAFC' }}>{product.productName}</span>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '40px', justifyContent: 'space-between' }}>
        {/* Left Column: Image Gallery */}
        <div style={{ flex: '1 1 500px', maxWidth: '600px' }}>
          <div
            style={{
              width: '100%',
              height: '450px',
              backgroundColor: '#0F172A',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
            }}
          >
            <img src={selectedImage} alt={product.productName} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
          </div>

          {/* Thumbnails */}
          {currentSku.images && currentSku.images.length > 1 && (
            <div style={{ display: 'flex', gap: '12px', marginTop: '16px', overflowX: 'auto', paddingBottom: '8px' }}>
              {currentSku.images.map((img, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedImage(img.imageUrl)}
                  style={{
                    width: '80px',
                    height: '80px',
                    backgroundColor: '#1E293B',
                    border: selectedImage === img.imageUrl ? '2px solid #F59E0B' : '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                  }}
                >
                  <img src={img.imageUrl} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Product details panel */}
        <div style={{ flex: '1 1 400px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <span style={{ fontSize: '12px', textTransform: 'uppercase', color: '#D97706', fontWeight: 600, letterSpacing: '0.05em' }}>
              {product.brand}
            </span>
            <h1 style={{ fontSize: '28px', fontWeight: 700, margin: '8px 0 4px 0', color: '#F8FAFC' }}>
              {product.productName}
            </h1>
            <span style={{ fontSize: '13px', color: '#64748B' }}>Ref: {product.productReference}</span>
          </div>

          {/* Pricing Comparison */}
          <div
            style={{
              padding: '16px',
              backgroundColor: 'rgba(30, 41, 59, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.05)',
              borderRadius: '8px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
              {price > 0 ? (
                <>
                  <span style={{ fontSize: '28px', fontWeight: 800, color: '#F59E0B' }}>${price.toFixed(2)}</span>
                  {listPrice > price && (
                    <span style={{ fontSize: '16px', textDecoration: 'line-through', color: '#64748B' }}>
                      ${listPrice.toFixed(2)}
                    </span>
                  )}
                </>
              ) : (
                <span style={{ fontSize: '24px', fontWeight: 800, color: '#10B981' }}>Free Sample</span>
              )}
            </div>
            {discount > 0 && (
              <span style={{ color: '#EF4444', fontSize: '13px', fontWeight: 600, display: 'block', marginTop: '6px' }}>
                You save ${Math.abs(listPrice - price).toFixed(2)} ({discount}% Off)
              </span>
            )}
          </div>

          {/* SKU Selector (if multiple options exist) */}
          {product.items.length > 1 && (
            <div>
              <span style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#94A3B8', marginBottom: '8px' }}>
                Select Option:
              </span>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {product.items.map((item) => (
                  <button
                    key={item.itemId}
                    onClick={() => {
                      setSelectedSku(item)
                      if (item.images && item.images.length > 0) {
                        setSelectedImage(item.images[0].imageUrl)
                      }
                    }}
                    style={{
                      padding: '10px 16px',
                      backgroundColor: currentSku.itemId === item.itemId ? '#D97706' : '#1E293B',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontSize: '13px',
                      fontWeight: 600,
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity Selector and Add to Cart */}
          {isAvailable ? (
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '8px', overflow: 'hidden' }}>
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  style={{ padding: '10px 16px', backgroundColor: '#1E293B', color: 'white', border: 'none', cursor: 'pointer' }}
                >
                  -
                </button>
                <span style={{ padding: '0 16px', fontSize: '15px', fontWeight: 600 }}>{quantity}</span>
                <button
                  onClick={() => setQuantity(q => q + 1)}
                  style={{ padding: '10px 16px', backgroundColor: '#1E293B', color: 'white', border: 'none', cursor: 'pointer' }}
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                disabled={cartLoading}
                style={{
                  flex: 1,
                  padding: '14px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: cartSuccess ? '#10B981' : '#D97706',
                  color: 'white',
                  fontWeight: 700,
                  fontSize: '15px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(217, 119, 6, 0.3)',
                }}
              >
                {cartLoading ? 'Adding to Cart...' : cartSuccess ? '✓ Item Added' : 'Add to Cart'}
              </button>
            </div>
          ) : (
            <button
              disabled
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#475569',
                color: '#94A3B8',
                fontWeight: 700,
                fontSize: '15px',
              }}
            >
              🚫 Temporarily Out of Stock
            </button>
          )}
        </div>
      </div>

      {/* Description Panel */}
      <div style={{ marginTop: '48px', borderTop: '1px solid rgba(255, 255, 255, 0.1)', paddingTop: '32px' }}>
        <h2 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '16px' }}>Product Description</h2>
        <div
          dangerouslySetInnerHTML={{ __html: product.description }}
          style={{ fontSize: '15px', color: '#CBD5E1', lineHeight: '1.6' }}
        />
      </div>
    </div>
  )
}

export default CustomProductDetails
