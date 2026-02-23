import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './Navbar.css'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="navbar-logo">🦷</span>
          <span>DentaFlow</span>
        </Link>

        <nav className={`navbar-links ${open ? 'open' : ''}`}>
          <a href="#servicios" onClick={() => setOpen(false)}>Servicios</a>
          {/* <a href="#nosotros" onClick={() => setOpen(false)}>Nosotros</a> */}
          <a href="#contacto" onClick={() => setOpen(false)}>Contacto</a>
          <Link to="/turno" className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>
            Reservar turno
          </Link>
          <Link to="/estado" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>
            Ver mi turno
          </Link>
        </nav>

        <button
          className="navbar-hamburger"
          onClick={() => setOpen(!open)}
          aria-label="Menú"
        >
          <span /><span /><span />
        </button>
      </div>
    </header>
  )
}
