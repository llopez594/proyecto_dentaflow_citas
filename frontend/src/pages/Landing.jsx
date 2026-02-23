import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import './Landing.css'

const services = [
  { icon: '🔍', title: 'Consulta General', desc: 'Evaluación completa de tu salud bucal con diagnóstico profesional.' },
  { icon: '✨', title: 'Limpieza Dental', desc: 'Remoción de sarro y pulido profesional para una sonrisa radiante.' },
  { icon: '🦷', title: 'Tratamiento de Caries', desc: 'Restauración con materiales de última generación.' },
  { icon: '😁', title: 'Ortodoncia', desc: 'Alineación dental con brackets o alineadores transparentes.' },
  { icon: '💎', title: 'Blanqueamiento', desc: 'Blanqueamiento profesional hasta 8 tonos más claro.' },
  { icon: '🔬', title: 'Endodoncia', desc: 'Tratamiento de conductos sin dolor con técnicas modernas.' },
]

const stats = [
  { value: '5.000+', label: 'Pacientes atendidos' },
  { value: '15+', label: 'Años de experiencia' },
  { value: '98%', label: 'Satisfacción' },
  { value: '6', label: 'Especialidades' },
]

export default function Landing() {
  return (
    <div className="landing">
      <Navbar />

      {/* HERO */}
      <section className="hero">
        <div className="hero-bg" />
        <div className="container hero-content">
          <div className="hero-text animate-in">
            <span className="hero-tag">Consultorio Odontológico 🦷</span>
            <h1>Tu sonrisa merece <em>el mejor</em> cuidado</h1>
            <p>
              Reservá tu turno en segundos. Sin llamadas, sin esperas innecesarias.
              Gestionamos tu atención de forma simple y ordenada.
            </p>
            <div className="hero-actions">
              <Link to="/turno" className="btn btn-primary btn-lg">
                📅 Reservar turno
              </Link>
              <Link to="/estado" className="btn btn-outline btn-lg">
                🔎 Ver estado de mi turno
              </Link>
            </div>
          </div>
          <div className="hero-card animate-in" style={{ animationDelay: '0.15s' }}>
            <div className="hero-card-inner">
              <div className="hero-card-icon">🦷</div>
              <h3>Turnos online</h3>
              <p>Reservá en cualquier momento, desde cualquier lugar.</p>
              <div className="hero-status-preview">
                <div className="preview-item">
                  <span className="badge badge-scheduled">📅 Programado</span>
                  <span className="preview-label">Tu turno confirmado</span>
                </div>
                <div className="preview-item">
                  <span className="badge badge-in_service">🦷 En atención</span>
                  <span className="preview-label">Seguí en tiempo real</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="stats-bar">
        <div className="container stats-grid">
          {stats.map((s) => (
            <div key={s.label} className="stat-item">
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section className="section" id="servicios">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Nuestros servicios</span>
            <h2>Todo lo que necesitás para tu salud bucal</h2>
          </div>
          <div className="services-grid">
            {services.map((s) => (
              <div key={s.title} className="service-card card">
                <div className="service-icon">{s.icon}</div>
                <h4>{s.title}</h4>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section how-section">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">¿Cómo funciona?</span>
            <h2>Simple, rápido y sin complicaciones</h2>
          </div>
          <div className="steps-grid">
            {[
              { n: '01', title: 'Reservá tu turno', desc: 'Completá el formulario con tus datos y elegí el servicio y horario que más te convenga.' },
              { n: '02', title: 'Recibís tu código', desc: 'Guardá tu número de turno para poder consultar el estado en cualquier momento.' },
              { n: '03', title: 'Seguí tu atención', desc: 'Consultá en línea si tu turno está programado, si ya te llamaron o si estás siendo atendido.' },
            ].map((step) => (
              <div key={step.n} className="step-card">
                <span className="step-num">{step.n}</span>
                <h4>{step.title}</h4>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container cta-inner">
          <h2>¿Listo para reservar?</h2>
          <p>Elegí el servicio que necesitás y gestioná tu turno sin salir de casa.</p>
          <Link to="/turno" className="btn btn-accent btn-lg">
            Reservar mi turno ahora
          </Link>
        </div>
      </section>

      {/* CONTACT */}
      <section className="section" id="contacto">
        <div className="container">
          <div className="contact-grid">
            <div id="nosotros">
              <span className="section-tag">Nosotros</span>
              <h2>DentaFlow Odontología</h2>
              <p style={{ marginTop: '12px', color: 'var(--text-muted)', lineHeight: 1.8 }}>
                Somos un consultorio odontológico comprometido con la salud bucal de nuestros pacientes.
                Contamos con profesionales capacitados y tecnología de última generación.
              </p>
            </div>
            <div className="contact-info card" style={{ padding: '28px' }}>
              <h4>Información de contacto</h4>
              <div className="contact-items">
                <div className="contact-item"><span>📍</span><span>AV. VIA VZLA, C/C BOLIVIA, C.C. VENEZUELA NIVEL 1, LOCAL 16, URB, Ciudad Guayana 8050, Bolívar, Venezuela</span></div>
                <div className="contact-item"><span>📞</span><span>+58 414-8763690</span></div>
                <div className="contact-item"><span>✉️</span><span>turnos@dentaflow.com</span></div>
                <div className="contact-item"><span>🕐</span><span>Lun–Vie: 8:30 am – 05:00 pm</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container footer-inner">
          <span>🦷 <strong>DentaFlow</strong> — Sistema de gestión de turnos</span>
          <div className="footer-links">
            <Link to="/admin/login">Panel de administración</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
