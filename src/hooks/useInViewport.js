import { useState, useEffect, useRef } from 'react'

export function useInViewport(threshold = 0.3) {
  const ref = useRef(null)
  const [inViewport, setInViewport] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInViewport(true)
      },
      { threshold }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])

  return [ref, inViewport]
}
