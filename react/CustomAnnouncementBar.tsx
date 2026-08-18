import React, { useState } from 'react'

interface CustomAnnouncementBarProps {
  message?: string
  badgeText?: string
  linkUrl?: string
  linkText?: string
  logoAssetPath?: string
  backgroundColor?: string
  textColor?: string
}

export const CustomAnnouncementBar: React.FC<CustomAnnouncementBarProps> = ({
  message = 'Exclusive Flash Sale! Get 25% Off Luxury Collections with code SAPHIRE25',
  badgeText = 'LIMITED TIME',
  linkUrl = '/sale',
  linkText = 'Shop Now →',
  logoAssetPath = 'assets/saphire-logo.png',
  backgroundColor = '#0F172A',
  textColor = '#F8FAFC',
}) => {
  const [isVisible, setIsVisible] = useState(true)
  const [logoError, setLogoError] = useState(false)

  if (!isVisible) return null

  return (
    <div
      style={{
        backgroundColor,
        color: textColor,
        padding: '10px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '14px',
        fontWeight: 500,
        boxShadow: '0 2px 10px rgba(0,0,0,0.15)',
        position: 'relative',
        zIndex: 99,
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        {logoAssetPath && !logoError && (
          <img
            src={logoAssetPath}
            alt="Brand Logo"
            style={{ height: '24px', width: 'auto', objectFit: 'contain' }}
            onError={() => setLogoError(true)}
          />
        )}
        <span
          style={{
            backgroundColor: '#D97706',
            color: '#FFFFFF',
            padding: '2px 8px',
            borderRadius: '12px',
            fontSize: '11px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
          }}
        >
          {badgeText}
        </span>
        <span>{message}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        {linkUrl && (
          <a
            href={linkUrl}
            style={{
              color: '#F59E0B',
              textDecoration: 'underline',
              fontWeight: 600,
              transition: 'color 0.2s ease',
            }}
          >
            {linkText}
          </a>
        )}
        <button
          onClick={() => setIsVisible(false)}
          aria-label="Close Announcement"
          style={{
            background: 'transparent',
            border: 'none',
            color: textColor,
            cursor: 'pointer',
            fontSize: '16px',
            opacity: 0.8,
            padding: '4px',
            lineHeight: 1,
          }}
        >
          ✕
        </button>
      </div>
    </div>
  )
}

;(CustomAnnouncementBar as any).schema = {
  title: 'Custom Announcement Bar',
  description: 'Top banner bar with brand asset integration and promotion link',
  type: 'object',
  properties: {
    message: {
      title: 'Announcement Message',
      type: 'string',
      default: 'Exclusive Flash Sale! Get 25% Off Luxury Collections',
    },
    badgeText: {
      title: 'Badge Tag',
      type: 'string',
      default: 'LIMITED TIME',
    },
    linkUrl: {
      title: 'Link URL',
      type: 'string',
      default: '/sale',
    },
    linkText: {
      title: 'Link Text',
      type: 'string',
      default: 'Shop Now →',
    },
    logoAssetPath: {
      title: 'Local Asset Logo Path',
      type: 'string',
      default: 'assets/saphire-logo.png',
    },
    backgroundColor: {
      title: 'Background Color',
      type: 'string',
      default: '#0F172A',
    },
  },
}

export default CustomAnnouncementBar
