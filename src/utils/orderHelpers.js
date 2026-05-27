export function getItemAddons(item) {
  if (item?.addons?.length) return item.addons
  return []
}

export function calcAddonsTotal(addons = []) {
  return addons.reduce((sum, a) => sum + (a.price || 0), 0)
}

export function calcLineTotal(entry) {
  if (!entry) return 0
  const addons = Object.values(entry.addons || {})
  const unit = entry.price + calcAddonsTotal(addons)
  return unit * (entry.quantity || 1)
}

export function formatOrderLine(entry) {
  const addons = Object.values(entry.addons || {})
  const addonText =
    addons.length > 0 ? ` + ${addons.map((a) => a.name).join(', ')}` : ''
  return `${entry.name} × ${entry.quantity}${addonText}`
}

export function cartKey(id) {
  return String(id)
}

export function addItemToCart(cart, item) {
  const key = cartKey(item.id)
  if (cart[key]) {
    return {
      ...cart,
      [key]: { ...cart[key], quantity: cart[key].quantity + 1 },
    }
  }
  return {
    ...cart,
    [key]: { ...item, quantity: 1, addons: {} },
  }
}

export function cartItemCount(cart) {
  return Object.values(cart).reduce((n, e) => n + (e.quantity || 0), 0)
}
