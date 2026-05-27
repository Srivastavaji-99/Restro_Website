import { useState, useEffect } from 'react'

export default function HeroCarousel({ slides = [] }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (slides.length <= 1) return
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [slides.length])

  if (!slides.length) return null

  const slide = slides[index]

  return (
    <section id="home" className="hero-carousel">
      {slides.map((s, i) => (
        <div
          key={s.id}
          className={`hero-slide ${i === index ? 'active' : ''}`}
          style={{ backgroundImage: `url(${s.image})` }}
          aria-hidden={i !== index}
        />
      ))}
      <div className="hero-overlay" />
      <div className="hero-content">
        <h1>{slide.title}</h1>
        <p>{slide.subtitle}</p>
        <a href="#menu" className="btn-primary">
          View Menu
        </a>
      </div>
      {slides.length > 1 && (
        <div className="hero-dots">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={i === index ? 'active' : ''}
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      )}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            className="hero-arrow prev"
            aria-label="Previous slide"
            onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
          >
            ‹
          </button>
          <button
            type="button"
            className="hero-arrow next"
            aria-label="Next slide"
            onClick={() => setIndex((i) => (i + 1) % slides.length)}
          >
            ›
          </button>
        </>
      )}
    </section>
  )
}
