import { useEffect, useState } from 'react'

const PORTRAIT_PHONE = '(orientation: portrait) and (max-width: 767px) and (pointer: coarse)'
const COMPACT_LANDSCAPE = '(orientation: landscape) and (max-height: 600px) and (max-width: 1100px)'

export function useGameLayout() {
  const [layout, setLayout] = useState(() => {
    const rotated = window.matchMedia(PORTRAIT_PHONE).matches
    return { rotated, compact: rotated || window.matchMedia(COMPACT_LANDSCAPE).matches }
  })

  useEffect(() => {
    const portrait = window.matchMedia(PORTRAIT_PHONE)
    const landscape = window.matchMedia(COMPACT_LANDSCAPE)
    const update = () => setLayout({
      rotated: portrait.matches,
      compact: portrait.matches || landscape.matches,
    })

    portrait.addEventListener('change', update)
    landscape.addEventListener('change', update)
    update()
    return () => {
      portrait.removeEventListener('change', update)
      landscape.removeEventListener('change', update)
    }
  }, [])

  return layout
}
