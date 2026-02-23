import { useState } from 'react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import { createAppointment } from '../services/api'
import { SERVICES, TIME_SLOTS } from '../services/constants'
import './BookAppointment.css'

import { MIN_DATE, MAX_DATE } from '../services/dateUtils'

export default function BookAppointment() {
  const [step, setStep] = useState(1) // 1=form, 2=success
  const [loading, setLoading] = useState(false)
  const [appointmentData, setAppointmentData] = useState(null)
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    dni: '',
    service: '',
    date: '',
    time: '',
    notes: '',
  })
  const [errors, setErrors] = useState({})

  function handleChange(e) {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
    if (errors[name]) setErrors((e) => ({ ...e, [name]: '' }))
  }

  function validate() {
    const errs = {}
    if (!form.name.trim()) errs.name = 'El nombre es obligatorio'
    if (!form.email.match(/^\S+@\S+\.\S+$/)) errs.email = 'Email inválido'
    if (!form.phone.trim()) errs.phone = 'El teléfono es obligatorio'
    if (!form.service) errs.service = 'Seleccioná un servicio'
    if (!form.date) errs.date = 'Seleccioná una fecha'
    if (!form.time) errs.time = 'Seleccioná un horario'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setLoading(true)
    try {
      const { data } = await createAppointment({
        patientName: form.name,
        email: form.email,
        phone: form.phone,
        dni: form.dni,
        service: form.service,
        scheduledDate: `${form.date}T${form.time}:00`,
        notes: form.notes,
      })
      setAppointmentData(data)
      setStep(2)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al reservar el turno. Intentá de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Navbar />
      <div className="book-page">
        <div className="book-container">
          {step === 1 && (
            <>
              <div className="book-header">
                <Link to="/" className="back-link">← Volver al inicio</Link>
                <h1>Reservar turno</h1>
                <p>Completá el formulario y te asignamos un turno de forma inmediata.</p>
              </div>

              <form className="book-form card" onSubmit={handleSubmit} noValidate>
                <div className="form-section">
                  <h3>Datos del paciente</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Nombre completo *</label>
                      <input
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        className={`form-control ${errors.name ? 'error' : ''}`}
                        placeholder="María García"
                      />
                      {errors.name && <span className="form-error">{errors.name}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">DNI / Documento</label>
                      <input
                        name="dni"
                        value={form.dni}
                        onChange={handleChange}
                        className="form-control"
                        placeholder="12.345.678"
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Email *</label>
                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        className={`form-control ${errors.email ? 'error' : ''}`}
                        placeholder="maria@email.com"
                      />
                      {errors.email && <span className="form-error">{errors.email}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Teléfono *</label>
                      <input
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        className={`form-control ${errors.phone ? 'error' : ''}`}
                        placeholder="+58 422 000-0000"
                      />
                      {errors.phone && <span className="form-error">{errors.phone}</span>}
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <h3>Detalles del turno</h3>
                  <div className="form-group">
                    <label className="form-label">Servicio *</label>
                    <select
                      name="service"
                      value={form.service}
                      onChange={handleChange}
                      className={`form-control ${errors.service ? 'error' : ''}`}
                    >
                      <option value="">— Seleccioná un servicio —</option>
                      {SERVICES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    {errors.service && <span className="form-error">{errors.service}</span>}
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Fecha *</label>
                      <input
                        type="date"
                        name="date"
                        value={form.date}
                        onChange={handleChange}
                        min={MIN_DATE}
                        max={MAX_DATE}
                        className={`form-control ${errors.date ? 'error' : ''}`}
                      />
                      {errors.date && <span className="form-error">{errors.date}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Horario *</label>
                      <select
                        name="time"
                        value={form.time}
                        onChange={handleChange}
                        className={`form-control ${errors.time ? 'error' : ''}`}
                      >
                        <option value="">— Seleccioná un horario —</option>
                        {TIME_SLOTS.map((t) => (
                          <option key={t} value={t}>{t} hs</option>
                        ))}
                      </select>
                      {errors.time && <span className="form-error">{errors.time}</span>}
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Observaciones (opcional)</label>
                    <textarea
                      name="notes"
                      value={form.notes}
                      onChange={handleChange}
                      className="form-control"
                      rows={3}
                      placeholder="Contanos si tenés alguna condición especial o consulta..."
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width: '100%' }}>
                  {loading ? '⏳ Reservando...' : '📅 Confirmar turno'}
                </button>
              </form>
            </>
          )}

          {step === 2 && appointmentData && (
            <div className="success-view card animate-in">
              <div className="success-icon">✅</div>
              <h2>¡Turno confirmado!</h2>
              <p>Tu turno fue reservado exitosamente. Guardá el siguiente código para consultar el estado:</p>

              <div className="ticket-box">
                <span className="ticket-label">Tu número de turno</span>
                <strong className="ticket-id">{appointmentData._id || appointmentData.id}</strong>
                <span className="ticket-sub">Mostralo al llegar al consultorio</span>
              </div>

              <div className="ticket-details">
                <div className="ticket-row">
                  <span>Paciente</span>
                  <strong>{form.name}</strong>
                </div>
                <div className="ticket-row">
                  <span>Servicio</span>
                  <strong>{form.service}</strong>
                </div>
                <div className="ticket-row">
                  <span>Fecha y hora</span>
                  <strong>{form.date} – {form.time} hs</strong>
                </div>
              </div>

              <div className="success-actions">
                <Link
                  to={`/estado?id=${appointmentData._id || appointmentData.id}`}
                  className="btn btn-primary"
                >
                  🔎 Ver estado de mi turno
                </Link>
                <Link to="/" className="btn btn-ghost">
                  Volver al inicio
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
