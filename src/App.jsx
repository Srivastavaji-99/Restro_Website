import { useState, useEffect, useCallback } from 'react'
import { api } from './api/client'
import Navbar from './components/Navbar'
import HeroCarousel from './components/HeroCarousel'
import MenuSection from './components/MenuSection'
import AboutSection from './components/AboutSection'
import ServicesSection from './components/ServicesSection'
import ContactSection from './components/ContactSection'
import Footer from './components/Footer'
import OrderModal from './components/OrderModal'
import OrderCartBar from './components/OrderCartBar'
import ShopAdminPanel from './components/ShopAdminPanel'
import { addItemToCart } from './utils/orderHelpers'
import './App.css'

function App() {
  const [site, setSite] = useState(null)
  const [menu, setMenu] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [modalTab, setModalTab] = useState('order')
  const [modalService, setModalService] = useState('')
  const [menuFilter, setMenuFilter] = useState(null)
  const [cart, setCart] = useState({})
  const [cartNotice, setCartNotice] = useState('')

  const handleMenuNavigate = useCallback((filter) => {
    setMenuFilter(filter)
  }, [])

  const clearMenuFilter = useCallback(() => setMenuFilter(null), [])

  const loadData = useCallback(async () => {
    try {
      const [siteData, menuData] = await Promise.all([api.getSite(), api.getMenu()])
      setSite(siteData)
      setMenu(menuData)
      setError('')
    } catch (err) {
      setError(err.message || 'Could not connect to server. Start the backend with npm run server')
    }
  }, [])

  useEffect(() => {
    loadData().finally(() => setLoading(false))
  }, [loadData])

  const openOrder = (tab = 'order', serviceId = '') => {
    setModalTab(tab)
    setModalService(serviceId)
    setModalOpen(true)
  }

  const handleAddToOrder = (item) => {
    setCart((c) => addItemToCart(c, item))
    setCartNotice(`${item.name} added to your order`)
    setTimeout(() => setCartNotice(''), 2500)
    openOrder('order')
  }

  const handleServiceAction = (serviceId) => {
    if (serviceId === 'table-booking') {
      openOrder('booking')
    } else if (serviceId === 'online-order') {
      openOrder('order')
    } else {
      openOrder('service', serviceId)
    }
  }

  if (loading) {
    return (
      <div className="app-loading">
        <p>Loading Bella Vista…</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="app-error">
        <h1>Connection Error</h1>
        <p>{error}</p>
        <code>npm run dev</code> — starts frontend and backend together
      </div>
    )
  }

  const name = site?.restaurant?.name || 'Bella Vista'

  return (
    <>
      <Navbar
        restaurantName={name}
        menuItems={menu}
        onOrderNow={() => openOrder('order')}
        onMenuNavigate={handleMenuNavigate}
      />
      <main>
        <HeroCarousel slides={site?.heroSlides} />
        <MenuSection
          items={menu}
          activeFilter={menuFilter}
          onFilterConsumed={clearMenuFilter}
          onAddToOrder={handleAddToOrder}
        />
        {cartNotice && (
          <p className="cart-notice" role="status">
            {cartNotice}
          </p>
        )}
        <AboutSection about={site?.about} />
        <ServicesSection services={site?.services} onServiceAction={handleServiceAction} />
        <ContactSection contact={site?.contact} />
        <ShopAdminPanel onMenuUpdated={loadData} />
      </main>
      <Footer
        restaurantName={name}
        summary={site?.footer?.summary}
        contact={site?.contact}
      />
      <OrderCartBar cart={cart} onOpenOrder={() => openOrder('order')} />
      <OrderModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        menuItems={menu}
        cart={cart}
        setCart={setCart}
        initialTab={modalTab}
        initialService={modalService}
        onOrderPlaced={() => setCart({})}
      />
    </>
  )
}

export default App
