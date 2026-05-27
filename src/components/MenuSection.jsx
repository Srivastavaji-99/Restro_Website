import { useState, useEffect, useMemo } from 'react'
import { formatPrice } from '../utils/formatPrice'

const CUISINE_ORDER = ['Indian', 'Chinese', 'Italian', 'American']

export default function MenuSection({ items = [], activeFilter, onFilterConsumed, onAddToOrder }) {
  const [cuisine, setCuisine] = useState('Indian')
  const [category, setCategory] = useState('All')

  useEffect(() => {
    if (!activeFilter) return
    if (activeFilter.cuisine) setCuisine(activeFilter.cuisine)
    if (activeFilter.category) setCategory(activeFilter.category)
    else setCategory('All')
    onFilterConsumed?.()
  }, [activeFilter, onFilterConsumed])

  const cuisines = useMemo(() => {
    const fromMenu = [...new Set(items.map((i) => i.cuisine).filter(Boolean))]
    return CUISINE_ORDER.filter((c) => fromMenu.includes(c))
  }, [items])

  const cuisineItems = useMemo(
    () => items.filter((i) => i.cuisine === cuisine),
    [items, cuisine]
  )

  const categories = useMemo(() => {
    const cats = [...new Set(cuisineItems.map((i) => i.category))]
    return ['All', ...cats]
  }, [cuisineItems])

  useEffect(() => {
    if (!categories.includes(category)) setCategory('All')
  }, [categories, category])

  const visibleItems = useMemo(() => {
    if (category === 'All') return cuisineItems
    return cuisineItems.filter((i) => i.category === category)
  }, [cuisineItems, category])

  return (
    <section id="menu" className="section menu-section">
      <div className="section-header">
        <span className="section-label">हमारा मेन्यू</span>
        <h2>Our Full Menu</h2>
        <p>Indian, Chinese, Italian & American — every dish with a photo, prices in ₹</p>
      </div>

      <div className="menu-cuisine-tabs" role="tablist" aria-label="Cuisine type">
        {cuisines.map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={cuisine === c}
            className={`menu-tab ${cuisine === c ? 'active' : ''}`}
            onClick={() => {
              setCuisine(c)
              setCategory('All')
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="menu-category-tabs" role="tablist" aria-label="Food category">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={category === cat}
            className={`menu-chip ${category === cat ? 'active' : ''}`}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="menu-category">
        <h3>
          {cuisine}
          {category !== 'All' ? ` — ${category}` : ''}
          <span className="menu-count">({visibleItems.length} items)</span>
        </h3>
        {visibleItems.length === 0 ? (
          <p className="menu-empty">No items in this category.</p>
        ) : (
          <div className="menu-grid">
            {visibleItems.map((item) => (
              <article key={item.id} className="menu-card" id={`menu-item-${item.id}`}>
                <div
                  className="menu-card-image"
                  style={{ backgroundImage: `url(${item.image})` }}
                />
                <div className="menu-card-body">
                  <div className="menu-card-top">
                    <h4>{item.name}</h4>
                    <span className="price">{formatPrice(item.price)}</span>
                  </div>
                  <p>{item.description}</p>
                  {onAddToOrder && (
                    <button
                      type="button"
                      className="btn-add-order"
                      onClick={() => onAddToOrder(item)}
                    >
                      Add to order
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
