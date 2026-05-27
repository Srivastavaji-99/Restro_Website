import { useState, useEffect, useMemo } from 'react'
import { api } from '../api/client'
import { formatPrice } from '../utils/formatPrice'
import {
  calcLineTotal,
  getItemAddons,
  cartKey,
  addItemToCart,
} from '../utils/orderHelpers'

const TABS = {
  order: 'order',
  booking: 'booking',
  service: 'service',
}

const ORDER_TYPES = [
  { value: 'pickup', label: 'Pickup' },
  { value: 'delivery', label: 'Home Delivery' },
  { value: 'dine-in', label: 'Dine In' },
]

const SERVICE_LABELS = {
  'table-booking': 'Table Booking',
  'online-order': 'Online Order',
  'home-delivery': 'Home Delivery',
  catering: 'Catering',
}

export default function OrderModal({
  open,
  onClose,
  menuItems = [],
  cart = {},
  setCart,
  initialTab = 'order',
  initialService = '',
  onOrderPlaced,
}) {
  const [tab, setTab] = useState(initialTab)
  const [serviceId, setServiceId] = useState(initialService)
  const [status, setStatus] = useState({ type: '', text: '' })
  const [loading, setLoading] = useState(false)

  const [orderForm, setOrderForm] = useState({
    customerName: '',
    email: '',
    phone: '',
    orderType: 'pickup',
    address: '',
    notes: '',
  })

  const [bookingForm, setBookingForm] = useState({
    customerName: '',
    email: '',
    phone: '',
    date: '',
    time: '',
    guests: 2,
    notes: '',
  })

  const [serviceForm, setServiceForm] = useState({
    customerName: '',
    email: '',
    phone: '',
    details: '',
  })

  useEffect(() => {
    if (open) {
      setTab(initialTab)
      setServiceId(initialService)
      setStatus({ type: '', text: '' })
    }
  }, [open, initialTab, initialService])

  useEffect(() => {
    if (!open || tab !== TABS.order) return
    const el = document.getElementById('your-order-list')
    if (el && Object.keys(cart).length > 0) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [cart, open, tab])

  const cartEntries = useMemo(() => Object.values(cart), [cart])
  const orderTotal = useMemo(
    () => cartEntries.reduce((s, e) => s + calcLineTotal(e), 0),
    [cartEntries]
  )

  const orderItemsPayload = useMemo(
    () =>
      cartEntries.map((e) => ({
        id: e.id,
        name: e.name,
        price: e.price,
        quantity: e.quantity,
        category: e.category,
        cuisine: e.cuisine,
        addons: Object.values(e.addons || {}),
        lineTotal: calcLineTotal(e),
      })),
    [cartEntries]
  )

  const addToCart = (item) => {
    setCart?.((c) => addItemToCart(c, item))
  }

  const removeFromCart = (id) => {
    const key = cartKey(id)
    setCart?.((c) => {
      const next = { ...c }
      delete next[key]
      return next
    })
  }

  const updateQty = (id, delta) => {
    const key = cartKey(id)
    setCart?.((c) => {
      const entry = c[key]
      if (!entry) return c
      const qty = entry.quantity + delta
      if (qty < 1) {
        const next = { ...c }
        delete next[key]
        return next
      }
      return { ...c, [key]: { ...entry, quantity: qty } }
    })
  }

  const toggleAddon = (itemId, addon) => {
    const key = cartKey(itemId)
    setCart?.((c) => {
      const entry = c[key]
      if (!entry) return c
      const addons = { ...entry.addons }
      if (addons[addon.id]) delete addons[addon.id]
      else addons[addon.id] = addon
      return { ...c, [key]: { ...entry, addons } }
    })
  }

  if (!open) return null

  const handleOrder = async (e) => {
    e.preventDefault()
    if (!orderItemsPayload.length) {
      setStatus({ type: 'error', text: 'Add at least one dish to your order' })
      return
    }
    setLoading(true)
    setStatus({ type: '', text: '' })
    try {
      const result = await api.createOrder({
        customerName: orderForm.customerName,
        email: orderForm.email,
        phone: orderForm.phone,
        orderType: orderForm.orderType,
        address: orderForm.address,
        notes: orderForm.notes,
        items: orderItemsPayload,
      })
      const lines = result.order.items
        .map((i) => {
          const addonStr =
            i.addons?.length > 0
              ? ` (${i.addons.map((a) => a.name).join(', ')})`
              : ''
          return `${i.name} ×${i.quantity}${addonStr}`
        })
        .join('; ')
      setStatus({
        type: 'success',
        text: `Order #${result.order.id} placed! ${lines}. Total: ${formatPrice(result.order.total)}`,
      })
      setCart?.({})
      onOrderPlaced?.()
      setOrderForm({
        customerName: '',
        email: '',
        phone: '',
        orderType: 'pickup',
        address: '',
        notes: '',
      })
    } catch (err) {
      setStatus({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  const handleBooking = async (e) => {
    e.preventDefault()
    setLoading(true)
    setStatus({ type: '', text: '' })
    try {
      const result = await api.createBooking(bookingForm)
      setStatus({
        type: 'success',
        text: `Booking #${result.booking.id} confirmed for ${bookingForm.date} at ${bookingForm.time}`,
      })
      setBookingForm({
        customerName: '',
        email: '',
        phone: '',
        date: '',
        time: '',
        guests: 2,
        notes: '',
      })
    } catch (err) {
      setStatus({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  const handleService = async (e) => {
    e.preventDefault()
    if (!serviceId) {
      setStatus({ type: 'error', text: 'Select a service' })
      return
    }
    setLoading(true)
    setStatus({ type: '', text: '' })
    try {
      const result = await api.createServiceRequest({
        serviceId,
        ...serviceForm,
      })
      setStatus({
        type: 'success',
        text: `${SERVICE_LABELS[serviceId] || 'Service'} request #${result.request.id} received!`,
      })
      setServiceForm({ customerName: '', email: '', phone: '', details: '' })
    } catch (err) {
      setStatus({ type: 'error', text: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal modal-order"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="modal-title"
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
          ×
        </button>
        <h2 id="modal-title">Order & Book</h2>

        <div className="modal-tabs">
          <button
            type="button"
            className={tab === TABS.order ? 'active' : ''}
            onClick={() => setTab(TABS.order)}
          >
            Online Order
          </button>
          <button
            type="button"
            className={tab === TABS.booking ? 'active' : ''}
            onClick={() => setTab(TABS.booking)}
          >
            Table Booking
          </button>
          <button
            type="button"
            className={tab === TABS.service ? 'active' : ''}
            onClick={() => setTab(TABS.service)}
          >
            Service Request
          </button>
        </div>

        {status.text && (
          <p className={`form-status ${status.type}`} role="alert">
            {status.text}
          </p>
        )}

        {tab === TABS.order && (
          <form className="modal-form" onSubmit={handleOrder}>
            <div className="order-layout">
              <div className="order-menu-pick">
                <p className="picker-label">Choose dishes (tap Add):</p>
                <div className="picker-list compact">
                  {menuItems.map((item) => (
                    <div key={item.id} className="picker-row">
                      <div className="picker-row-info">
                        <strong>{item.name}</strong>
                        <span>
                          {item.cuisine} · {item.category} — {formatPrice(item.price)}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn-add-cart"
                        onClick={() => addToCart(item)}
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="order-cart" id="your-order-list">
                <p className="picker-label">
                  Your order {cartEntries.length > 0 && `(${cartEntries.length})`}
                </p>
                {cartEntries.length === 0 ? (
                  <p className="cart-empty">
                    No items yet. Click <strong>Add</strong> on the left, or use{' '}
                    <strong>Add to order</strong> on menu cards.
                  </p>
                ) : (
                  <ul className="cart-lines">
                    {cartEntries.map((entry) => {
                      const addons = getItemAddons(entry)
                      return (
                        <li key={entry.id} className="cart-line">
                          <div className="cart-line-head">
                            <div>
                              <strong>{entry.name}</strong>
                              <span className="cart-base">
                                Base: {formatPrice(entry.price)} · Qty:
                              </span>
                            </div>
                            <div className="qty-controls">
                              <button type="button" onClick={() => updateQty(entry.id, -1)}>
                                −
                              </button>
                              <span>{entry.quantity}</span>
                              <button type="button" onClick={() => updateQty(entry.id, 1)}>
                                +
                              </button>
                            </div>
                          </div>

                          {addons.length > 0 && (
                            <div className="cart-addons">
                              <span className="addons-label">Add-ons:</span>
                              <div className="addons-grid">
                                {addons.map((addon) => (
                                  <label key={addon.id} className="addon-chip">
                                    <input
                                      type="checkbox"
                                      checked={!!entry.addons?.[addon.id]}
                                      onChange={() => toggleAddon(entry.id, addon)}
                                    />
                                    <span>
                                      {addon.name} (+{formatPrice(addon.price)})
                                    </span>
                                  </label>
                                ))}
                              </div>
                            </div>
                          )}

                          {Object.values(entry.addons || {}).length > 0 && (
                            <p className="cart-addon-summary">
                              Added:{' '}
                              {Object.values(entry.addons)
                                .map((a) => a.name)
                                .join(', ')}
                            </p>
                          )}

                          <div className="cart-line-foot">
                            <span className="cart-line-total">
                              Line total: {formatPrice(calcLineTotal(entry))}
                            </span>
                            <button
                              type="button"
                              className="cart-remove"
                              onClick={() => removeFromCart(entry.id)}
                            >
                              Remove
                            </button>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}
                {orderTotal > 0 && (
                  <p className="order-total">Order total: {formatPrice(orderTotal)}</p>
                )}
              </div>
            </div>

            <div className="form-row">
              <label>
                Name
                <input
                  required
                  value={orderForm.customerName}
                  onChange={(e) => setOrderForm({ ...orderForm, customerName: e.target.value })}
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  required
                  value={orderForm.email}
                  onChange={(e) => setOrderForm({ ...orderForm, email: e.target.value })}
                />
              </label>
            </div>
            <div className="form-row">
              <label>
                Phone
                <input
                  value={orderForm.phone}
                  onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })}
                />
              </label>
              <label>
                Order type
                <select
                  value={orderForm.orderType}
                  onChange={(e) => setOrderForm({ ...orderForm, orderType: e.target.value })}
                >
                  {ORDER_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {orderForm.orderType === 'delivery' && (
              <label>
                Delivery address
                <input
                  required
                  value={orderForm.address}
                  onChange={(e) => setOrderForm({ ...orderForm, address: e.target.value })}
                />
              </label>
            )}
            <label>
              Notes
              <textarea
                rows={2}
                value={orderForm.notes}
                onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
              />
            </label>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Placing…' : 'Place Order'}
            </button>
          </form>
        )}

        {tab === TABS.booking && (
          <form className="modal-form" onSubmit={handleBooking}>
            <div className="form-row">
              <label>
                Name
                <input
                  required
                  value={bookingForm.customerName}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, customerName: e.target.value })
                  }
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  required
                  value={bookingForm.email}
                  onChange={(e) => setBookingForm({ ...bookingForm, email: e.target.value })}
                />
              </label>
            </div>
            <div className="form-row">
              <label>
                Phone
                <input
                  value={bookingForm.phone}
                  onChange={(e) => setBookingForm({ ...bookingForm, phone: e.target.value })}
                />
              </label>
              <label>
                Guests
                <input
                  type="number"
                  min={1}
                  max={20}
                  required
                  value={bookingForm.guests}
                  onChange={(e) =>
                    setBookingForm({ ...bookingForm, guests: Number(e.target.value) })
                  }
                />
              </label>
            </div>
            <div className="form-row">
              <label>
                Date
                <input
                  type="date"
                  required
                  value={bookingForm.date}
                  onChange={(e) => setBookingForm({ ...bookingForm, date: e.target.value })}
                />
              </label>
              <label>
                Time
                <input
                  type="time"
                  required
                  value={bookingForm.time}
                  onChange={(e) => setBookingForm({ ...bookingForm, time: e.target.value })}
                />
              </label>
            </div>
            <label>
              Special requests
              <textarea
                rows={2}
                value={bookingForm.notes}
                onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
              />
            </label>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Booking…' : 'Book Table'}
            </button>
          </form>
        )}

        {tab === TABS.service && (
          <form className="modal-form" onSubmit={handleService}>
            <label>
              Service
              <select
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                required
              >
                <option value="">Choose a service</option>
                {Object.entries(SERVICE_LABELS).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <div className="form-row">
              <label>
                Name
                <input
                  required
                  value={serviceForm.customerName}
                  onChange={(e) =>
                    setServiceForm({ ...serviceForm, customerName: e.target.value })
                  }
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  required
                  value={serviceForm.email}
                  onChange={(e) => setServiceForm({ ...serviceForm, email: e.target.value })}
                />
              </label>
            </div>
            <label>
              Phone
              <input
                value={serviceForm.phone}
                onChange={(e) => setServiceForm({ ...serviceForm, phone: e.target.value })}
              />
            </label>
            <label>
              Details
              <textarea
                rows={3}
                placeholder="Event date, party size, delivery address, etc."
                value={serviceForm.details}
                onChange={(e) => setServiceForm({ ...serviceForm, details: e.target.value })}
              />
            </label>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Submitting…' : 'Submit Request'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
