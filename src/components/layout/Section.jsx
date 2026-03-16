import { useInViewport } from '../../hooks/useInViewport'
import '../../styles/animations.css'

export function Section({ children, className = '' }) {
  const [ref, inViewport] = useInViewport(0.15)

  return (
    <section
      ref={ref}
      className={`narrative-section ${inViewport ? 'fade-in-visible' : ''} ${className}`}
      style={{
        opacity: inViewport ? undefined : 0,
        maxWidth: 'var(--content-width)',
        margin: '0 auto',
        padding: 'var(--space-16) var(--space-6)',
      }}
    >
      {children}
    </section>
  )
}
