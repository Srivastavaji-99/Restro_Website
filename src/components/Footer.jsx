export default function Footer({ restaurantName, summary, contact }) {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-brand">
          <h3>{restaurantName}</h3>
          <p>{summary}</p>
        </div>
        <div className="footer-links">
          <h4>Quick Links</h4>
          <ul>
            <li><a href="#home">Home</a></li>
            <li><a href="#menu">Menu</a></li>
            <li><a href="#about">About</a></li>
            <li><a href="#services">Services</a></li>
            <li><a href="#contact">Contact</a></li>
            <li><a href="#shop-admin">Shop Manager</a></li>
          </ul>
        </div>
        <div className="footer-contact">
          <h4>Contact</h4>
          {contact && (
            <ul>
              <li>{contact.address}</li>
              <li><a href={`tel:${contact.phone?.replace(/\s/g, '')}`}>{contact.phone}</a></li>
              <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
              <li>{contact.hours}</li>
            </ul>
          )}
        </div>
      </div>
      <div className="footer-bottom">
        <p>© {year} {restaurantName}. All rights reserved.</p>
      </div>
    </footer>
  )
}
