const icons = {
  table: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="8" width="18" height="3" rx="1" />
      <path d="M6 11v8M12 11v8M18 11v8" strokeLinecap="round" />
    </svg>
  ),
  cart: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="9" cy="20" r="1" />
      <circle cx="18" cy="20" r="1" />
      <path d="M2 2h2l2.4 12.4a1 1 0 001 .8h9.2a1 1 0 00.9-.6L21 6H6" strokeLinecap="round" />
    </svg>
  ),
  delivery: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 12h11l3-6H6" strokeLinecap="round" />
      <path d="M14 6l2 6h5l-2 6H5" strokeLinecap="round" />
      <circle cx="7" cy="18" r="2" />
      <circle cx="18" cy="18" r="2" />
    </svg>
  ),
  catering: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M4 10h16M6 14h12M8 18h8" strokeLinecap="round" />
      <path d="M12 4v6" strokeLinecap="round" />
    </svg>
  ),
}

export default function ServicesSection({ services = [], onServiceAction }) {
  return (
    <section id="services" className="section services-section">
      <div className="section-header">
        <span className="section-label">What We Offer</span>
        <h2>Our Services</h2>
        <p>Book, order, deliver, or cater — we handle it all</p>
      </div>
      <div className="services-grid">
        {services.map((service) => (
          <article key={service.id} className="service-card">
            <div className="service-icon">{icons[service.icon] || icons.table}</div>
            <h3>{service.title}</h3>
            <p>{service.description}</p>
            <button
              type="button"
              className="btn-outline"
              onClick={() => onServiceAction(service.id)}
            >
              Get Started
            </button>
          </article>
        ))}
      </div>
    </section>
  )
}
