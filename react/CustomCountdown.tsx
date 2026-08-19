import React, { useState, useEffect } from 'react'

interface CustomCountdownProps {
  title?: string
  targetDate?: string // ISO date string e.g. "2026-12-31T23:59:59"
  ctaText?: string
  ctaLink?: string
}

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

export const CustomCountdown: React.FC<CustomCountdownProps> = ({
  title = '🔥 Summer Luxury Deals End Soon!',
  targetDate = '2026-09-17T00:00:00Z',
  ctaText = 'Claim Offer Now',
  ctaLink = '/deals',
}) => {
  const calculateTimeLeft = (): TimeLeft => {
    const difference = +new Date(targetDate) - +new Date()
    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 }
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    }
  }

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calculateTimeLeft())
  const [isExpired, setIsExpired] = useState(false)

  useEffect(() => {
    // Check initial state
    const initialDiff = +new Date(targetDate) - +new Date()
    if (initialDiff <= 0) {
      setIsExpired(true)
    }

    const timer = setInterval(() => {
      const currentLeft = calculateTimeLeft()
      setTimeLeft(currentLeft)

      if (currentLeft.days === 0 && currentLeft.hours === 0 && currentLeft.minutes === 0 && currentLeft.seconds === 0) {
        setIsExpired(true)
        clearInterval(timer)
      }
    }, 1000)

    return () => clearInterval(timer)
  }, [targetDate])

  const renderCard = (value: number, label: string) => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1E293B 0%, #0F172A 100%)',
        color: '#FFFFFF',
        borderRadius: '8px',
        padding: '12px 16px',
        minWidth: '70px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        border: '1px solid rgba(255,255,255,0.1)',
      }}
    >
      <span style={{ fontSize: '24px', fontWeight: 700, color: isExpired ? '#64748B' : '#F59E0B' }}>
        {String(value).padStart(2, '0')}
      </span>
      <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#94A3B8', marginTop: '2px' }}>
        {label}
      </span>
    </div>
  )

  return (
    <div
      style={{
        background: 'linear-gradient(90deg, #0F172A 0%, #1E1B4B 100%)',
        color: '#F8FAFC',
        padding: '24px 32px',
        borderRadius: '12px',
        margin: '24px 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
        opacity: isExpired ? 0.85 : 1,
      }}
    >
      <div>
        <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#F8FAFC' }}>
          {isExpired ? '🚫 Deal Expired!' : title}
        </h3>
        <p style={{ margin: '4px 0 0 0', fontSize: '14px', color: '#CBD5E1' }}>
          {isExpired ? 'This promotional offer has ended.' : 'Hurry up! Stock is limited for this special release.'}
        </p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {renderCard(timeLeft.days, 'Days')}
        <span style={{ fontSize: '20px', fontWeight: 700, color: isExpired ? '#64748B' : '#F59E0B' }}>:</span>
        {renderCard(timeLeft.hours, 'Hours')}
        <span style={{ fontSize: '20px', fontWeight: 700, color: isExpired ? '#64748B' : '#F59E0B' }}>:</span>
        {renderCard(timeLeft.minutes, 'Mins')}
        <span style={{ fontSize: '20px', fontWeight: 700, color: isExpired ? '#64748B' : '#F59E0B' }}>:</span>
        {renderCard(timeLeft.seconds, 'Secs')}
      </div>

      <div>
        <a
          href={isExpired ? '#' : ctaLink}
          style={{
            display: 'inline-block',
            backgroundColor: isExpired ? '#475569' : '#D97706',
            color: isExpired ? '#94A3B8' : '#FFFFFF',
            fontWeight: 600,
            fontSize: '14px',
            padding: '12px 24px',
            borderRadius: '8px',
            textDecoration: 'none',
            pointerEvents: isExpired ? 'none' : 'auto',
            cursor: isExpired ? 'default' : 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: isExpired ? 'none' : '0 4px 12px rgba(217, 119, 6, 0.4)',
          }}
        >
          {isExpired ? 'Offer Ended' : ctaText}
        </a>
      </div>
    </div>
  )
}

;(CustomCountdown as any).schema = {
  title: 'Custom Countdown Timer',
  description: 'Interactive countdown timer component for promotions',
  type: 'object',
  properties: {
    title: {
      title: 'Title',
      type: 'string',
      default: '🔥 Summer Luxury Deals End Soon!',
    },
    targetDate: {
      title: 'Target ISO Date',
      type: 'string',
      format: 'date-time',
      default: '2026-09-17T00:00:00Z',
    },
    ctaText: {
      title: 'CTA Text',
      type: 'string',
      default: 'Claim Offer Now',
    },
    ctaLink: {
      title: 'CTA Link',
      type: 'string',
      default: '/deals',
    },
  },
}

export default CustomCountdown
