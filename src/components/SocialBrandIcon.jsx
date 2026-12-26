import { useId } from 'react'

export default function SocialBrandIcon({ platform, size = 18 }) {
  const gradientId = `instagram-gradient-${useId().replace(/:/g, '')}`

  if (platform === 'Facebook') {
    return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#1877F2"/>
      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9c0-.9.3-1.5 1.6-1.5h1.7V4.8c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V11H7.3v3h2.8v8h3.4z" fill="#fff"/>
    </svg>
  }

  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <defs>
      <linearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#FFDC80"/>
        <stop offset="50%" stopColor="#F56040"/>
        <stop offset="100%" stopColor="#833AB4"/>
      </linearGradient>
    </defs>
    <rect x="1" y="1" width="22" height="22" rx="6" fill={`url(#${gradientId})`}/>
    <rect x="5.5" y="5.5" width="13" height="13" rx="4" fill="none" stroke="#fff" strokeWidth="2"/>
    <circle cx="12" cy="12" r="3.1" fill="none" stroke="#fff" strokeWidth="2"/>
    <circle cx="17.3" cy="6.9" r="1.1" fill="#fff"/>
  </svg>
}
