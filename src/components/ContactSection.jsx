import { useState } from 'react'
import { api } from '../api/client'

export default function ContactSection({ contact }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })
  const [status, setStatus] = useState({ type: '', text: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setStatus({ type: '', text: '' })
    try {
      await api.createContact(form)
      setStatus({ type: 'success', text: 'Message sent! We will reply soon.' })
      setForm({ name: '', email: '', phone: '', message: '' })
    } catch (err) {
      setStatus({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="contact" className="section contact-section">
      <div className="contact-grid">
        <div className="contact-info">
          <span className="section-label">Get in Touch</span>
          <h2>Contact Us</h2>
          {contact && (
            <ul className="contact-details">
              <li>
                <strong>Address</strong>
                <span>{contact.address}</span>
              </li>
              <li>
                <strong>Phone</strong>
                <a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a>
              </li>
              <li>
                <strong>Email</strong>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </li>
              <li>
                <strong>Hours</strong>
                <span>{contact.hours}</span>
              </li>
            </ul>
          )}
        </div>
        <form className="contact-form" onSubmit={handleSubmit}>
          <label>
            Name
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </label>
          <label>
            Phone
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </label>
          <label>
            Message
            <textarea
              required
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
          </label>
          {status.text && (
            <p className={`form-status ${status.type}`} role="alert">
              {status.text}
            </p>
          )}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Sending…' : 'Send Message'}
          </button>
        </form>
      </div>
    </section>
  )
}
