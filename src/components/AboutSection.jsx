export default function AboutSection({ about }) {
  if (!about) return null

  return (
    <section id="about" className="section about-section">
      <div className="about-grid">
        <div
          className="about-image"
          style={{ backgroundImage: `url(${about.image})` }}
          role="img"
          aria-label="Restaurant interior"
        />
        <div className="about-content">
          <span className="section-label">About Us</span>
          <h2>{about.title}</h2>
          {about.paragraphs?.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <div className="about-stats">
            {about.highlights?.map((h) => (
              <div key={h.label} className="stat">
                <strong>{h.value}</strong>
                <span>{h.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
