import type { ReactNode } from 'react'

/** 朱墨两仪印：点击切界，永远零冷却。 */
export function TwoPoleSeal() {
  return (
    <svg className="two-pole-svg" viewBox="0 0 52 52" aria-hidden="true">
      <defs>
        <clipPath id="tp-left">
          <path d="M26 4C13.85 4 4 13.85 4 26c0 12.15 9.85 22 22 22V4Z" />
        </clipPath>
        <clipPath id="tp-right">
          <path d="M26 4c12.15 0 22 9.85 22 22 0 12.15-9.85 22-22 22V4Z" />
        </clipPath>
      </defs>
      <circle cx="26" cy="26" r="23.4" fill="none" stroke="currentColor" strokeOpacity=".46" />
      <g clipPath="url(#tp-left)">
        <rect x="3" y="3" width="23" height="46" fill="#0c0e12" />
        <path d="M26 4C13.85 4 4 13.85 4 26c0 12.15 9.85 22 22 22V4Z" fill="none" stroke="#efe9dd" strokeOpacity=".18" />
        <circle cx="17" cy="19" r="2.2" fill="#efe9dd" opacity=".8" />
      </g>
      <g clipPath="url(#tp-right)">
        <rect x="26" y="3" width="23" height="46" fill="#8c1d18" />
        <circle cx="35" cy="33" r="2.2" fill="#d4a252" opacity=".9" />
      </g>
      <path d="M26 4v44" stroke="#0c0e12" strokeOpacity=".55" strokeWidth=".8" />
      <circle cx="26" cy="26" r="23.4" fill="none" stroke="#d4a252" strokeOpacity=".32" strokeWidth=".6" />
      {Array.from({ length: 12 }).map((_, i) => (
        <path
          key={i}
          d={`M26 1.4v2.2`}
          transform={`rotate(${i * 30} 26 26)`}
          stroke="#d4a252"
          strokeOpacity=".35"
          strokeWidth=".7"
        />
      ))}
    </svg>
  )
}

/** 小篆意印章；不用字体也可读作一枚旧印。 */
export function SealStamp({ glyph, size = 64, tone = 'red' }: { glyph: string; size?: number; tone?: 'red' | 'gold' }) {
  return (
    <span
      className={`seal-stamp ${tone}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.52) }}
      aria-hidden="true"
    >
      <i />
      {glyph}
    </span>
  )
}

export function InkRule({ children }: { children?: ReactNode }) {
  return (
    <div className="ink-rule">
      <span />
      {children}
      <span />
    </div>
  )
}
