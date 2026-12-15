import { site } from '../config/site'

type LogoProps = {
  size?: 'sm' | 'md' | 'lg'
  showWordmark?: boolean
  className?: string
}

const sizes = {
  sm: { img: 32, text: 'text-base' },
  md: { img: 40, text: 'text-lg' },
  lg: { img: 56, text: 'text-xl' },
} as const

const Logo = ({ size = 'md', showWordmark = true, className = '' }: LogoProps) => {
  const s = sizes[size]
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src="/logo.webp"
        alt=""
        width={s.img}
        height={s.img}
        className="rounded-xl ring-1 ring-line-strong shadow-sm"
        decoding="async"
      />
      {showWordmark && <span className={`font-display font-bold tracking-tight text-fg ${s.text}`}>{site.name}</span>}
    </span>
  )
}

export default Logo
