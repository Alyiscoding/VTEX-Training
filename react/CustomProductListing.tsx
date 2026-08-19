import React, { useState, useEffect } from 'react'
import { CustomProductCard } from './CustomProductCard'

interface Product {
  productId: string
  productName: string
  brand: string
  brandId: number
  linkText: string
  categoryId: string
  items: Array<{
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
      }
    }>
  }>
}

const BRANDS = [
  { id: '2000001', name: 'Dooney' },
  { id: '2000004', name: 'Kanwood' },
  { id: '2000002', name: 'American Pull' },
]

const CATEGORIES = [
  { id: '585', name: 'Electrics' },
  { id: '4', name: 'Q Leather' },
  { id: '5', name: 'Textured Leather' },
]

export const CustomProductListing: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  // Filters state
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  
  // Pagination
  const [page, setPage] = useState(0)
  const pageSize = 8

  const fetchFilteredProducts = async () => {
    setLoading(true)
    setError(null)
    try {
      let url = `/_v/api/saphire/products`
      
      // Determine endpoint based on selection
      if (selectedBrand) {
        url = `/_v/api/saphire/products/brand/${selectedBrand}`
      } else if (selectedCategory) {
        url = `/_v/api/saphire/products/category/${selectedCategory}`
      } else {
        const from = page * pageSize
        const to = from + pageSize - 1
        url = `/_v/api/saphire/products?_from=${from}&_to=${to}`
      }

      const response = await fetch(url)
      if (!response.ok) {
        throw new Error('Failed to fetch listing products')
      }
      const data = await response.json()
      
      if (data && !data.error) {
        // If it's a single product object instead of array (from fallback queries), wrap it in an array
        const list = Array.isArray(data) ? data : [data]
        setProducts(list)
      } else {
        setError(data.message || 'No products found')
        setProducts([])
      }
    } catch (err) {
      setError((err as any).message || 'An error occurred while loading products')
      setProducts([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchFilteredProducts()
  }, [selectedBrand, selectedCategory, page])

  const handleClearFilters = () => {
    setSelectedBrand(null)
    setSelectedCategory(null)
    setSearchQuery('')
    setPage(0)
  }

  // Filter products locally by search query keyword
  const filteredProductsList = products.filter((prod) =>
    prod.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    prod.brand.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 16px', color: '#F8FAFC', minHeight: '600px' }}>
      <h1 style={{ fontSize: '26px', fontWeight: 700, marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px' }}>
        ✨ Saphire Luxury Catalog
      </h1>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '30px' }}>
        {/* Left Sidebar: Filters */}
        <div style={{ flex: '1 1 250px', maxWidth: '300px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Keyword Search */}
          <div style={{ background: '#1E293B', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#94A3B8', marginBottom: '8px' }}>
              Search Catalog
            </label>
            <input
              type="text"
              placeholder="Type keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery((e.target as HTMLInputElement).value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.1)',
                backgroundColor: '#0F172A',
                color: '#FFFFFF',
                fontSize: '14px',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Brand Filter */}
          <div style={{ background: '#1E293B', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <span style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#94A3B8', marginBottom: '12px' }}>
              Filter By Brand
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {BRANDS.map((brand) => (
                <button
                  key={brand.id}
                  onClick={() => {
                    setSelectedBrand(brand.id)
                    setSelectedCategory(null) // clear category
                    setPage(0)
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: selectedBrand === brand.id ? '#D97706' : 'transparent',
                    color: '#FFFFFF',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: selectedBrand === brand.id ? 700 : 500,
                    transition: 'all 0.2s ease',
                  }}
                >
                  {brand.name}
                </button>
              ))}
            </div>
          </div>

          {/* Category Filter */}
          <div style={{ background: '#1E293B', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <span style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#94A3B8', marginBottom: '12px' }}>
              Filter By Category
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setSelectedCategory(cat.id)
                    setSelectedBrand(null) // clear brand
                    setPage(0)
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: 'none',
                    backgroundColor: selectedCategory === cat.id ? '#D97706' : 'transparent',
                    color: '#FFFFFF',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: selectedCategory === cat.id ? 700 : 500,
                    transition: 'all 0.2s ease',
                  }}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Clear Filters Button */}
          {(selectedBrand || selectedCategory || searchQuery) && (
            <button
              onClick={handleClearFilters}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                border: '1px solid #EF4444',
                backgroundColor: 'transparent',
                color: '#EF4444',
                fontWeight: 600,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              Clear All Filters
            </button>
          )}
        </div>

        {/* Right Section: Products Grid */}
        <div style={{ flex: '1 1 600px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px', color: '#94A3B8' }}>
              <h3>Loading catalog grid...</h3>
            </div>
          ) : error || filteredProductsList.length === 0 ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                height: '300px',
                background: '#1E293B',
                border: '1px dashed rgba(255, 255, 255, 0.1)',
                borderRadius: '12px',
                color: '#94A3B8',
              }}
            >
              <h3>🚫 No Products Found</h3>
              <p style={{ marginTop: '8px', fontSize: '14px' }}>Try using different filters or query terms.</p>
              <button
                onClick={handleClearFilters}
                style={{ backgroundColor: '#D97706', border: 'none', color: 'white', padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', marginTop: '16px' }}
              >
                Reset Search
              </button>
            </div>
          ) : (
            <>
              {/* Grid Header Info */}
              <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'center', color: '#94A3B8', fontSize: '13px' }}>
                <span>Showing {filteredProductsList.length} products</span>
              </div>

              {/* Flex Grid */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px' }}>
                {filteredProductsList.map((prod) => (
                  <CustomProductCard key={prod.productId} product={prod} />
                ))}
              </div>

              {/* Pagination (Only visible when no category/brand filter is active, since those fetch direct results) */}
              {!selectedBrand && !selectedCategory && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '32px' }}>
                  <button
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={page === 0}
                    style={{
                      padding: '10px 20px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: page === 0 ? '#475569' : '#1E293B',
                      color: page === 0 ? '#94A3B8' : '#FFFFFF',
                      fontWeight: 600,
                      cursor: page === 0 ? 'default' : 'pointer',
                    }}
                  >
                    Previous
                  </button>
                  <span style={{ alignSelf: 'center', fontWeight: 600, fontSize: '14px' }}>Page {page + 1}</span>
                  <button
                    onClick={() => setPage((p) => p + 1)}
                    disabled={products.length < pageSize}
                    style={{
                      padding: '10px 20px',
                      borderRadius: '8px',
                      border: 'none',
                      backgroundColor: products.length < pageSize ? '#475569' : '#1E293B',
                      color: products.length < pageSize ? '#94A3B8' : '#FFFFFF',
                      fontWeight: 600,
                      cursor: products.length < pageSize ? 'default' : 'pointer',
                    }}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default CustomProductListing
