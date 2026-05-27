import { formatPrice } from '../utils/formatPrice'
import { calcLineTotal } from '../utils/orderHelpers'

export default function OrderCartBar({ cart, onOpenOrder }) {
  const entries = Object.values(cart)
  const count = entries.reduce((n, e) => n + (e.quantity || 0), 0)
  const total = entries.reduce((s, e) => s + calcLineTotal(e), 0)

  if (count === 0) return null

  return (
    <div className="order-cart-bar">
      <p>
        <strong>{count}</strong> item{count !== 1 ? 's' : ''} in order
        {total > 0 && <span> · {formatPrice(total)}</span>}
      </p>
      <button type="button" className="btn-primary" onClick={onOpenOrder}>
        View order & checkout
      </button>
    </div>
  )
}
