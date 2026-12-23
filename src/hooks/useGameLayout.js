import { useEffect, useState } from 'react'

const PORTRAIT_PHONE = '(orientation: portrait) and (max-width: 767px) and (pointer: coarse)'
const COMPACT_LANDSCAPE = '(orientation: landscape) and (max-height: 600px) and (max-width: 1100px)'
const NATIVE_PHONE_LANDSCAPE = COMPACT_LANDSCAPE + ' and (pointer: coarse)'

function readLayout() {
  const portraitPhone = window.matchMedia(PORTRAIT_PHONE).matches
  const nativeLandscape = window.matchMedia(NATIVE_PHONE_LANDSCAPE).matches
  return {
    portraitPhone,
    nativeLandscape,
    compact: portraitPhone || window.matchMedia(COMPACT_LANDSCAPE).matches,
  }
}

export function useGameLayout() {
  const [layout, setLayout] = useState(readLayout)

  useEffect(() => {
    const queries = [PORTRAIT_PHONE, COMPACT_LANDSCAPE, NATIVE_PHONE_LANDSCAPE]
      .map(query => window.matchMedia(query))
    const update = () => setLayout(readLayout())

    queries.forEach(query => query.addEventListener('change', update))
    update()
    return () => {
      queries.forEach(query => query.removeEventListener('change', update))
    }
  }, [])

  return layout
}
