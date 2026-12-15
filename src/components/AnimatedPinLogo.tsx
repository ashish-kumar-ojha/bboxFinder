import { useEffect, useId, useRef, useState } from 'react'

interface AnimatedPinLogoProps {
  className?: string
}

/**
 * Animated location-pin logo: tiles arrive, the pin drops and squashes, then floats over a ripple.
 * Click replays the intro. Distances are percentages so the motion fits the sidebar.
 */
const AnimatedPinLogo = ({ className = '' }: AnimatedPinLogoProps) => {
  const rawId = useId().replace(/:/g, '')
  const gPin = `gPin-${rawId}`
  const gL = `gL-${rawId}`
  const gB = `gB-${rawId}`
  const gR = `gR-${rawId}`

  const svgRef = useRef<SVGSVGElement>(null)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    const svg = svgRef.current
    if (!svg || !playing) return

    const tiles = svg.querySelectorAll<SVGPathElement>('.tile')
    const onEnd = (event: AnimationEvent) => {
      if (event.animationName !== 'geo-pin-tile-in') return
      ;(event.currentTarget as Element).classList.add('is-settled')
    }

    tiles.forEach(tile => {
      tile.classList.remove('is-settled')
      tile.addEventListener('animationend', onEnd)
    })

    return () => {
      tiles.forEach(tile => tile.removeEventListener('animationend', onEnd))
    }
  }, [playing])

  const replay = () => {
    setPlaying(false)
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setPlaying(true))
    })
  }

  return (
    <button
      type="button"
      className={`geo-pin-logo ${playing ? 'is-playing' : ''} ${className}`}
      onClick={replay}
      aria-label="GeoDock. Replay logo animation"
      title="GeoDock"
    >
      <svg ref={svgRef} viewBox="140 230 960 820" role="img" aria-hidden="true">
        <defs>
          <linearGradient id={gPin} x1="470" y1="330" x2="800" y2="800" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#1e9bff" />
            <stop offset="0.55" stopColor="#1a62ff" />
            <stop offset="1" stopColor="#1536e6" />
          </linearGradient>
          <linearGradient id={gL} x1="270" y1="880" x2="560" y2="740" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#4f95fa" />
            <stop offset="1" stopColor="#70b8fc" />
          </linearGradient>
          <linearGradient id={gB} x1="420" y1="940" x2="760" y2="920" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#4f95fa" />
            <stop offset="0.5" stopColor="#5ba8fc" />
            <stop offset="1" stopColor="#6bc3ff" />
          </linearGradient>
          <linearGradient id={gR} x1="680" y1="880" x2="990" y2="780" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#4fb3f6" />
            <stop offset="1" stopColor="#66dcec" />
          </linearGradient>
        </defs>

        <g>
          <ellipse className="ring r1" cx="627" cy="830" rx="420" ry="150" />
          <ellipse className="ring r2" cx="627" cy="830" rx="420" ry="150" />
          <ellipse className="ring r3" cx="627" cy="830" rx="420" ry="150" />
        </g>

        <path
          className="tile t1"
          fill={`url(#${gL})`}
          d="M405 718 Q425 710 447 720 L545 775 Q556 782 545 790 L372 886 Q362 892 352 888 L272 849 Q258 838 259 820 Q260 806 275 798 Z"
        />
        <path
          className="tile t2"
          fill={`url(#${gB})`}
          d="M552 824 Q568 816 584 824 Q600 838 618 850 L780 928 L660 982 Q612 1002 560 982 L408 912 Q398 906 404 902 Z"
        />
        <path
          className="tile t3"
          fill={`url(#${gR})`}
          d="M710 772 L805 722 Q828 712 852 722 L980 802 Q998 815 995 833 Q993 845 975 855 L850 912 Q830 918 812 910 L672 836 Q664 830 670 824 Z"
        />

        <ellipse className="shadow" cx="627" cy="838" rx="70" ry="14" fill="#0b2a8a" />

        <g className="drop">
          <g className="float">
            <path
              className="dot"
              fill={`url(#${gPin})`}
              fillRule="evenodd"
              d="M627 322 C740 322 833 410 833 520 C833 590 790 650 745 705 L640 818 Q627 830 614 818 L510 700 C462 640 421 585 421 520 C421 410 514 322 627 322 Z M627 435 A88 86 0 1 0 627.01 435 Z"
            />
          </g>
        </g>
      </svg>
    </button>
  )
}

export default AnimatedPinLogo
