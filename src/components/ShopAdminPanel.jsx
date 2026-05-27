import { useState, useEffect } from 'react'
import { api } from '../api/client'
const CUISINES = ['Indian', 'Chinese', 'Italian', 'American']

const DEFAULT_CATEGORIES = [
  'Starters',
  'Pizza',
  'Paratha',
  'Main Course',
  'Pasta',
  'Burgers',
  'Breads',
  'Desserts',
  'Drinks',
]

export default function ShopAdminPanel({ onMenuUpdated }) {
  const [open, setOpen] = useState(false)
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES)
  const [status, setStatus] = useState({ type: '', text: '' })
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '',
    price: '',
    description: '',
    image: '',
    cuisine: 'Indian',
    category: 'Pizza',
  })

  useEffect(() => {
    if (!open) return
    api
      .getMenuCategories()
      .then((data) => {
        if (data.categories?.length) setCategories(data.categories)
      })
      .catch(() => {})
  }, [open])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setStatus({ type: '', text: '' })
    try {
      const result = await api.addMenuItem({
        name: form.name,
        price: Number(form.price),
        description: form.description,
        image: form.image,
        cuisine: form.cuisine,
        category: form.category,
      })
      setStatus({
        type: 'success',
        text: `"${result.item.name}" added to ${result.item.cuisine} → ${result.item.category}. Add-ons loaded automatically.`,
      })
      setForm({
        name: '',
        price: '',
        description: '',
        image: '',
        cuisine: form.cuisine,
        category: form.category,
      })
      onMenuUpdated?.()
    } catch (err) {
      setStatus({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="shop-admin" className="section shop-admin-section">
      <div className="shop-admin-header">
        <div>
          <span className="section-label">Shop Manager</span>
          <h2>Add Your Own Product</h2>
          <p>
            Add a dish with cuisine and category — e.g. Pizza + Indian appears under Indian → Pizza
            with pizza add-ons (extra cheese, corn, cold drink…).
          </p>
        </div>
        <button
          type="button"
          className="btn-primary"
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close' : 'Add Product'}
        </button>
      </div>

      {open && (
        <form className="shop-admin-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label>
              Dish name *
              <input
                required
                placeholder="e.g. Special Paneer Pizza"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label>
              Price (₹) *
              <input
                type="number"
                min={0}
                required
                placeholder="299"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Cuisine *
              <select
                value={form.cuisine}
                onChange={(e) => setForm({ ...form, cuisine: e.target.value })}
              >
                {CUISINES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Category * (section on menu)
              <input
                list="menu-categories"
                required
                placeholder="Pizza, Paratha, Main Course…"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
              <datalist id="menu-categories">
                {categories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </label>
          </div>
          <label>
            Description
            <textarea
              rows={2}
              placeholder="Short description for customers"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </label>
          <label>
            Image URL (optional)
            <input
              type="url"
              placeholder="https://..."
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
            />
          </label>
          <p className="shop-admin-hint">
            Category <strong>{form.category}</strong> uses add-ons like{' '}
            {form.category === 'Pizza'
              ? 'extra cheese, corn, onion, cold drink'
              : form.category === 'Paratha'
                ? 'chutney, gravy, curd, extra butter'
                : 'naan, rice, cold drink (based on category)'}
            .
          </p>
          {status.text && (
            <p className={`form-status ${status.type}`} role="alert">
              {status.text}
            </p>
          )}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Saving…' : 'Add to Menu'}
          </button>
        </form>
      )}
    </section>
  )
}
