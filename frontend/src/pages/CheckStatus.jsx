import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { formatVE } from '../services/dateUtils'
import Navbar from '../components/Navbar'
import StatusBadge from '../components/StatusBadge'
import { getAppointmentStatus, checkInAppointment } from '../services/api'
import { STATUS_LABELS, VALID_TRANSITIONS } from '../services/constants'
import toast from 'react-hot-toast'
import './CheckStatus.css'

export default function CheckStatus() {
  const [searchParams] = useSearchParams()
  const [id, setId] = useState(searchParams.get('id') || '')
  const [appointment, setAppointment] = useState(null)
  const [loading, setLoading] = useState(false)
  const [checkingIn, setCheckingIn] = useState(false)
  const [searched, setSearched] = useState(false)

  useEffect(() => {
    if (searchParams.get('id')) handleSearch()
  }, [])

  async function handleSearch(e) {
    if (e) e.preventDefault()
    if (!id.trim()) return
    setLoading(true)
    setSearched(true)
    try {
      const { data } = await getAppointmentStatus(id.trim())
      setAppointment(data)
    } catch {
      setAppointment(null)
      toast.error('No se encontró el turno con ese código.')
    } finally {
      setLoading(false)
    }
  }

  async function handleCheckIn() {
    setCheckingIn(true)
    try {
      const { data } = await checkInAppointment(appointment._id || appointment.id)
      setAppointment(data)
      toast.success('¡Confirmado! Ya estás en la sala de espera.')
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo confirmar la llegada.')
    } finally {
      setCheckingIn(false)
    }
  }

  const statusFlow = ['scheduled', 'checked_in', 'in_service', 'completed']

  return (
    <div>
      <Navbar />
      <div className="status-page">
        <div className="status-container">
          <div className="status-header">
            <Link to="/" className="back-link">← Volver al inicio</Link>
            <h1>Estado de mi turno</h1>
            <p>Ingresá el código de turno que recibiste al hacer la reserva.</p>
          </div>

          <form className="search-form card" onSubmit={handleSearch}>
            <div className="form-group">
              <label className="form-label">Código de turno</label>
              <input
                value={id}
                onChange={(e) => setId(e.target.value)}
                className="form-control"
                placeholder="Ej: 65f3a2bc4d..."
                style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading || !id.trim()}>
              {loading ? '⏳ Buscando...' : '🔎 Consultar'}
            </button>
          </form>

          {searched && !loading && !appointment && (
            <div className="not-found card">
              <div className="not-found-icon">❓</div>
              <h3>Turno no encontrado</h3>
              <p>Verificá que el código sea correcto. Si reservaste recientemente, esperá unos minutos.</p>
            </div>
          )}

          {appointment && (
            <div className="appointment-card card animate-in">
              <div className="appt-header">
                <div>
                  <span className="appt-label">Turno</span>
                  <p className="appt-id">{appointment._id || appointment.id}</p>
                </div>
                <StatusBadge status={appointment.status} />
              </div>

              {/* Progress bar */}
              {!['cancelled', 'no_show'].includes(appointment.status) && (
                <div className="progress-track">
                  {statusFlow.map((s, i) => {
                    const currentIdx = statusFlow.indexOf(appointment.status)
                    const isDone = i <= currentIdx
                    const isActive = i === currentIdx
                    return (
                      <div key={s} className={`progress-step ${isDone ? 'done' : ''} ${isActive ? 'active' : ''}`}>
                        <div className="progress-dot" />
                        <span>{STATUS_LABELS[s]}</span>
                        {i < statusFlow.length - 1 && (
                          <div className={`progress-line ${isDone && i < currentIdx ? 'done' : ''}`} />
                        )}
                      </div>
                    )
                  })}
                </div>
              )}

              {['cancelled', 'no_show'].includes(appointment.status) && (
                <div className="appt-alert">
                  {appointment.status === 'cancelled' ? '🚫 Este turno fue cancelado.' : '❌ No se registró asistencia.'}
                </div>
              )}

              <div className="appt-details">
                <div className="appt-detail-item">
                  <span>Paciente</span>
                  <strong>{appointment.patientName}</strong>
                </div>
                <div className="appt-detail-item">
                  <span>Servicio</span>
                  <strong>{appointment.service}</strong>
                </div>
                {appointment.scheduledDate && (
                  <div className="appt-detail-item">
                    <span>Fecha y hora</span>
                    <strong>
                      {formatVE(appointment.scheduledDate, "d 'de' MMMM 'de' yyyy '–' HH:mm 'hs'")}

                    </strong>
                  </div>
                )}
                {appointment.notes && (
                  <div className="appt-detail-item">
                    <span>Observaciones</span>
                    <strong>{appointment.notes}</strong>
                  </div>
                )}
              </div>

              {/* Check-in button */}
              {appointment.status === 'scheduled' && (
                <div className="checkin-section">
                  <p>¿Ya llegaste al consultorio? Confirmá tu llegada para entrar a la sala de espera.</p>
                  <button
                    className="btn btn-primary"
                    onClick={handleCheckIn}
                    disabled={checkingIn}
                  >
                    {checkingIn ? '⏳ Confirmando...' : '🪑 Confirmar llegada'}
                  </button>
                </div>
              )}

              {appointment.status === 'checked_in' && (
                <div className="info-banner">
                  🪑 Estás en la sala de espera. El personal te llamará cuando sea tu turno.
                </div>
              )}

              {appointment.status === 'in_service' && (
                <div className="info-banner in-service">
                  🦷 Estás siendo atendido. ¡Que te vaya bien!
                </div>
              )}

              {appointment.status === 'completed' && (
                <div className="info-banner completed">
                  ✅ Tu atención ha finalizado. ¡Hasta la próxima!
                </div>
              )}

              <button className="btn btn-ghost btn-sm" onClick={handleSearch} style={{ marginTop: '16px' }}>
                🔄 Actualizar estado
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
