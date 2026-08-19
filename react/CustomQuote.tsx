import React, { useState, useEffect } from 'react'

interface QuoteData {
  content: string
  author: string
}

export const CustomQuote: React.FC = () => {
  const [quote, setQuote] = useState<QuoteData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isRotating, setIsRotating] = useState(false)
  const [isButtonHovered, setIsButtonHovered] = useState(false)

  const fetchQuote = async () => {
    setLoading(true)
    setError(null)
    setIsRotating(true)
    try {
      const response = await fetch('/_v/api/saphire/quote')
      if (!response.ok) {
        throw new Error('Failed to fetch random quote')
      }
      const data = (await response.json()) as any
      if (data && !data.error) {
        setQuote(data)
      } else {
        setError(data.message || 'Failed to parse quote')
      }
    } catch (err) {
      setError((err as any).message || 'Error occurred while loading quote')
    } finally {
      setLoading(false)
      setTimeout(() => setIsRotating(false), 500)
    }
  }

  useEffect(() => {
    fetchQuote()
  }, [])

  return (
    <div
      style={{
        maxWidth: '800px',
        margin: '32px auto',
        padding: '32px',
        background: 'linear-gradient(135deg, rgba(30, 41, 59, 0.9) 0%, rgba(15, 23, 42, 0.9) 100%)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '16px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.25)',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative Quote Mark Background Icon */}
      <span
        style={{
          position: 'absolute',
          top: '-10px',
          left: '20px',
          fontSize: '120px',
          fontWeight: '900',
          fontFamily: 'Georgia, serif',
          color: 'rgba(255, 255, 255, 0.03)',
          lineHeight: 1,
          userSelect: 'none',
        }}
      >
        “
      </span>

      {loading && !quote ? (
        <div style={{ padding: '24px 0', color: '#94A3B8' }}>
          <div
            style={{
              width: '30px',
              height: '30px',
              border: '3px solid rgba(255, 255, 255, 0.1)',
              borderTop: '3px solid #D97706',
              borderRadius: '50%',
              margin: '0 auto 16px auto',
              animation: 'spin 1s linear infinite',
            }}
          />
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
          <span style={{ fontSize: '14px', fontWeight: 500 }}>Fetching inspiration...</span>
        </div>
      ) : error ? (
        <div style={{ padding: '20px 0', color: '#EF4444' }}>
          <p style={{ margin: 0, fontSize: '15px', fontWeight: 600 }}>🚫 Could not retrieve quote</p>
          <p style={{ margin: '4px 0 16px 0', fontSize: '13px', color: '#64748B' }}>{error}</p>
          <button
            onClick={fetchQuote}
            style={{
              backgroundColor: '#D97706',
              border: 'none',
              color: 'white',
              padding: '8px 16px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 600,
              fontSize: '13px',
            }}
          >
            Try Again
          </button>
        </div>
      ) : (
        quote && (
          <div style={{ position: 'relative', zIndex: 1 }}>
            {/* Quote Content */}
            <p
              style={{
                fontSize: '20px',
                fontWeight: 500,
                fontStyle: 'italic',
                lineHeight: '1.6',
                color: '#F8FAFC',
                margin: '0 0 20px 0',
                letterSpacing: '-0.01em',
              }}
            >
              “{quote.content}”
            </p>

            {/* Quote Author */}
            <p
              style={{
                fontSize: '14px',
                fontWeight: 600,
                color: '#D97706',
                margin: '0 0 24px 0',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
              }}
            >
              — {quote.author}
            </p>

            {/* Refresh Quote Button */}
            <button
              onClick={fetchQuote}
              disabled={loading}
              onMouseEnter={() => setIsButtonHovered(true)}
              onMouseLeave={() => setIsButtonHovered(false)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: isButtonHovered ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                border: isButtonHovered ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid rgba(255, 255, 255, 0.1)',
                color: '#F8FAFC',
                padding: '10px 20px',
                borderRadius: '24px',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '13px',
                transition: 'all 0.2s ease',
              }}
            >
              <svg
                style={{
                  width: '14px',
                  height: '14px',
                  fill: '#F8FAFC',
                  transform: isRotating ? 'rotate(360deg)' : 'rotate(0deg)',
                  transition: 'transform 0.5s ease',
                }}
                viewBox="0 0 24 24"
              >
                <path d="M19 12a7 7 0 0 1-7 7c-3.87 0-7-3.13-7-7s3.13-7 7-7c1.93 0 3.68.79 4.95 2.05L14 10h7V3l-2.64 2.64C16.76 4.05 14.5 3 12 3a9 9 0 0 0-9 9 9 9 0 0 0 9 9c4.56 0 8.35-3.39 8.94-7.86h-2.06z" />
              </svg>
              {loading ? 'Refreshing...' : 'New Quote'}
            </button>
          </div>
        )
      )}
    </div>
  )
}

export default CustomQuote
