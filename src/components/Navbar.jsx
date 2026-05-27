import { useState, useRef, useEffect, useMemo } from 'react'
import Logo from './Logo'

export default function Navbar({ restaurantName, menuItems, onOrderNow, onMenuNavigate }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const navRef = useRef(null)

  const menuNav = useMemo(() => {
    const byCuisine = {}
    for (const item of menuItems) {
      const c = item.cuisine || 'Indian'
      if (!byCuisine[c]) byCuisine[c] = new Set()
      if (item.category) byCuisine[c].add(item.category)
    }
    const order = ['Indian', 'Chinese', 'Italian', 'American']
    return Object.entries(byCuisine)
      .map(([cuisine, cats]) => ({
        cuisine,
        categories: [...cats].sort(),
      }))
      .sort((a, b) => order.indexOf(a.cuisine) - order.indexOf(b.cuisine))
  }, [menuItems])

  const serviceLinks = [
    { id: 'table-booking', label: 'Table Booking', href: '#services' },
    { id: 'online-order', label: 'Online Order', href: '#services' },
    { id: 'home-delivery', label: 'Home Delivery', href: '#services' },
    { id: 'catering', label: 'Catering', href: '#services' },
  ]

  useEffect(() => {
    function handleClickOutside(e) {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setMenuOpen(false)
        setServicesOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const scrollTo = (id) => {
    setMobileOpen(false)
    setMenuOpen(false)
    setServicesOpen(false)
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const goToMenu = (cuisine, category = 'All') => {
    onMenuNavigate?.({ cuisine, category })
    scrollTo('#menu')
  }

  return (
    <header className="navbar" ref={navRef}>
      <div className="navbar-inner">
        <Logo name={restaurantName} />

        <button
          type="button"
          className="nav-toggle"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`nav-center ${mobileOpen ? 'open' : ''}`}>
          <button type="button" className="nav-link" onClick={() => scrollTo('#home')}>
            Home
          </button>

          <div className={`nav-dropdown ${menuOpen ? 'open' : ''}`}>
            <button
              type="button"
              className="nav-link dropdown-trigger"
              aria-expanded={menuOpen}
              onClick={() => {
                setMenuOpen(!menuOpen)
                setServicesOpen(false)
              }}
            >
              Menu
              <span className="chevron" aria-hidden="true" />
            </button>
            <ul className="dropdown-panel menu-nav-panel">
              <li>
                <button type="button" onClick={() => goToMenu('Indian')}>
                  All Items
                </button>
              </li>
              {menuNav.map(({ cuisine, categories }) => (
                <li key={cuisine} className="dropdown-group">
                  <span className="dropdown-group-label">{cuisine}</span>
                  <ul>
                    {categories.map((cat) => (
                      <li key={`${cuisine}-${cat}`}>
                        <button type="button" onClick={() => goToMenu(cuisine, cat)}>
                          {cat}
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>

          <div className={`nav-dropdown ${servicesOpen ? 'open' : ''}`}>
            <button
              type="button"
              className="nav-link dropdown-trigger"
              aria-expanded={servicesOpen}
              onClick={() => {
                setServicesOpen(!servicesOpen)
                setMenuOpen(false)
              }}
            >
              Services
              <span className="chevron" aria-hidden="true" />
            </button>
            <ul className="dropdown-panel">
              {serviceLinks.map((s) => (
                <li key={s.id}>
                  <button type="button" onClick={() => scrollTo('#services')}>
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <button type="button" className="nav-link" onClick={() => scrollTo('#about')}>
            About
          </button>
          <button type="button" className="nav-link" onClick={() => scrollTo('#contact')}>
            Contact
          </button>
        </nav>

        <button type="button" className="btn-order" onClick={onOrderNow}>
          Order Now
        </button>
      </div>
    </header>
  )
}
