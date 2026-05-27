import express from 'express'
import cors from 'cors'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = path.join(__dirname, 'data')

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

async function readJson(filename) {
  const raw = await fs.readFile(path.join(DATA_DIR, filename), 'utf-8')
  return JSON.parse(raw)
}

async function writeJson(filename, data) {
  await fs.writeFile(path.join(DATA_DIR, filename), JSON.stringify(data, null, 2))
}

function nextId(list) {
  return list.length ? Math.max(...list.map((x) => x.id)) + 1 : 1
}

async function loadAddonTemplates() {
  try {
    return await readJson('addonTemplates.json')
  } catch {
    return { byCategory: {}, default: [] }
  }
}

function resolveItemAddons(item, templates) {
  if (item.addons?.length) return item.addons
  return templates.byCategory?.[item.category] || templates.default || []
}

async function enrichMenu(menu) {
  const templates = await loadAddonTemplates()
  return menu.map((item) => ({
    ...item,
    addons: resolveItemAddons(item, templates),
  }))
}

function calcItemLineTotal(item) {
  const addonsTotal = (item.addons || []).reduce((s, a) => s + (a.price || 0), 0)
  return (item.price + addonsTotal) * (item.quantity || 1)
}

function calcOrderTotal(items) {
  return items.reduce((sum, item) => sum + calcItemLineTotal(item), 0)
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, message: 'Bella Vista API is running' })
})

app.get('/api/site', async (_req, res) => {
  try {
    const site = await readJson('site.json')
    res.json(site)
  } catch (err) {
    res.status(500).json({ error: 'Failed to load site data' })
  }
})

app.get('/api/menu', async (_req, res) => {
  try {
    const menu = await readJson('menu.json')
    res.json(await enrichMenu(menu))
  } catch (err) {
    res.status(500).json({ error: 'Failed to load menu' })
  }
})

app.get('/api/menu/categories', async (_req, res) => {
  try {
    const menu = await readJson('menu.json')
    const templates = await loadAddonTemplates()
    const cuisines = [...new Set(menu.map((i) => i.cuisine).filter(Boolean))]
    const categories = [...new Set(menu.map((i) => i.category).filter(Boolean))]
    const addonCategories = Object.keys(templates.byCategory || {})
    res.json({
      cuisines,
      categories: [...new Set([...categories, ...addonCategories])].sort(),
    })
  } catch (err) {
    res.status(500).json({ error: 'Failed to load categories' })
  }
})

app.post('/api/menu', async (req, res) => {
  const { name, price, description, image, cuisine, category } = req.body
  if (!name || price == null || !cuisine || !category) {
    return res.status(400).json({
      error: 'Name, price, cuisine, and category are required (e.g. Pizza goes under Indian → Pizza)',
    })
  }
  try {
    const menu = await readJson('menu.json')
    const item = {
      id: nextId(menu),
      name: String(name).trim(),
      cuisine: String(cuisine).trim(),
      category: String(category).trim(),
      price: Number(price),
      description: description?.trim() || '',
      image:
        image?.trim() ||
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80',
    }
    if (Number.isNaN(item.price) || item.price < 0) {
      return res.status(400).json({ error: 'Price must be a valid number' })
    }
    menu.push(item)
    await writeJson('menu.json', menu)
    const enriched = (await enrichMenu(menu)).find((m) => m.id === item.id)
    res.status(201).json({ success: true, item: enriched })
  } catch (err) {
    res.status(500).json({ error: 'Failed to add menu item' })
  }
})

app.post('/api/orders', async (req, res) => {
  const { customerName, email, phone, items, orderType, address, notes } = req.body
  if (!customerName || !email || !items?.length) {
    return res.status(400).json({ error: 'Name, email, and at least one item are required' })
  }
  try {
    const store = await readJson('submissions.json')
    const order = {
      id: nextId(store.orders),
      customerName,
      email,
      phone: phone || '',
      items,
      orderType: orderType || 'pickup',
      address: address || '',
      notes: notes || '',
      status: 'received',
      createdAt: new Date().toISOString(),
      total: calcOrderTotal(items),
    }
    store.orders.push(order)
    await writeJson('submissions.json', store)
    res.status(201).json({ success: true, order })
  } catch (err) {
    res.status(500).json({ error: 'Failed to save order' })
  }
})

app.post('/api/bookings', async (req, res) => {
  const { customerName, email, phone, date, time, guests, notes } = req.body
  if (!customerName || !email || !date || !time || !guests) {
    return res.status(400).json({ error: 'Name, email, date, time, and guests are required' })
  }
  try {
    const store = await readJson('submissions.json')
    const booking = {
      id: nextId(store.bookings),
      customerName,
      email,
      phone: phone || '',
      date,
      time,
      guests: Number(guests),
      notes: notes || '',
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    store.bookings.push(booking)
    await writeJson('submissions.json', store)
    res.status(201).json({ success: true, booking })
  } catch (err) {
    res.status(500).json({ error: 'Failed to save booking' })
  }
})

app.post('/api/contact', async (req, res) => {
  const { name, email, phone, message } = req.body
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required' })
  }
  try {
    const store = await readJson('submissions.json')
    const contact = {
      id: nextId(store.contacts),
      name,
      email,
      phone: phone || '',
      message,
      createdAt: new Date().toISOString(),
    }
    store.contacts.push(contact)
    await writeJson('submissions.json', store)
    res.status(201).json({ success: true, contact })
  } catch (err) {
    res.status(500).json({ error: 'Failed to save message' })
  }
})

app.post('/api/service-request', async (req, res) => {
  const { serviceId, customerName, email, phone, details } = req.body
  if (!serviceId || !customerName || !email) {
    return res.status(400).json({ error: 'Service, name, and email are required' })
  }
  try {
    const store = await readJson('submissions.json')
    const request = {
      id: nextId(store.serviceRequests),
      serviceId,
      customerName,
      email,
      phone: phone || '',
      details: details || '',
      status: 'received',
      createdAt: new Date().toISOString(),
    }
    store.serviceRequests.push(request)
    await writeJson('submissions.json', store)
    res.status(201).json({ success: true, request })
  } catch (err) {
    res.status(500).json({ error: 'Failed to save service request' })
  }
})

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`)
})
