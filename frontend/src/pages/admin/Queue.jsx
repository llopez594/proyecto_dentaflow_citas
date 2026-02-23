import { useState, useEffect } from 'react'
import { todayVE, formatHoraVE } from '../../services/dateUtils'
import toast from 'react-hot-toast'
import StatusBadge from '../../components/StatusBadge'
import { getAppointments, updateAppointmentStatus } from '../../services/api'
import { STATUS_LABELS, VALID_TRANSITIONS } from '../../services/constants'
import './Queue.css'

const QUEUE_STATUSES = ['checked_in', 'in_service']
const DONE_STATUSES = ['completed', 'no_show', 'cancelled']

export default function Queue() {
  const [queue, setQueue] = useState([])
  const [waiting, setWaiting] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)

  useEffect(() => {
    loadQueue()
    const interval = setInterval(loadQueue, 30000) // auto-refresh every 30s
    return () => clearInterval(interval)
  }, [])

  async function loadQueue() {
    try {
      const today = todayVE()
      // Load active queue
      const [resChecked, resService, resScheduled] = await Promise.all([
        getAppointments({ date: today, status: 'checked_in' }),
        getAppointments({ date: today, status: 'in_service' }),
        getAppointments({ date: today, status: 'scheduled' }),
      ])
      const toList = (d) => Array.isArray(d.data) ? d.data : (Array.isArray(d.data?.appointments) ? d.data.appointments : (Array.isArray(d.data?.data) ? d.data.data : []))
      const checkedIn = toList(resChecked)
      const inService = toList(resService)
      const scheduled = toList(resScheduled)
      setQueue([...inService, ...checkedIn])
      setWaiting(scheduled)
    } catch {
      // silent fail on refresh
    } finally {
      setLoading(false)
    }
  }

  async function changeStatus(appt, newStatus) {
    const id = appt._id || appt.id
    setUpdatingId(id)
    try {
      await updateAppointmentStatus(id, newStatus)
      toast.success(`${STATUS_LABELS[newStatus]}`)
      loadQueue()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al actualizar')
    } finally {
      setUpdatingId(null)
    }
  }

  const inService = queue.filter(a => a.status === 'in_service')
  const checkedIn = queue.filter(a => a.status === 'checked_in')

  return (
    <div>
      <div className="admin-page-header">
        <h1>Cola de atención</h1>
        <p>Vista en tiempo real del estado de la sala de espera</p>
      </div>

      <div className="admin-content">
        <div className="queue-grid">
          {/* In service */}
          <div className="queue-column">
            <div className="queue-col-header in-service-header">
              <span>🦷 En atención</span>
              <span className="queue-count">{inService.length}</span>
            </div>
            {loading ? (
              <div className="loading-center"><div className="spinner" /></div>
            ) : inService.length === 0 ? (
              <div className="queue-empty">No hay nadie en atención ahora.</div>
            ) : (
              inService.map((appt) => (
                <QueueCard
                  key={appt._id || appt.id}
                  appt={appt}
                  onAction={changeStatus}
                  updating={updatingId === (appt._id || appt.id)}
                />
              ))
            )}
          </div>

          {/* Waiting */}
          <div className="queue-column">
            <div className="queue-col-header waiting-header">
              <span>🪑 Sala de espera</span>
              <span className="queue-count">{checkedIn.length}</span>
            </div>
            {loading ? (
              <div className="loading-center"><div className="spinner" /></div>
            ) : checkedIn.length === 0 ? (
              <div className="queue-empty">La sala de espera está vacía.</div>
            ) : (
              checkedIn.map((appt) => (
                <QueueCard
                  key={appt._id || appt.id}
                  appt={appt}
                  onAction={changeStatus}
                  updating={updatingId === (appt._id || appt.id)}
                />
              ))
            )}
          </div>

          {/* Scheduled */}
          <div className="queue-column">
            <div className="queue-col-header scheduled-header">
              <span>📅 Próximos turnos</span>
              <span className="queue-count">{waiting.length}</span>
            </div>
            {loading ? (
              <div className="loading-center"><div className="spinner" /></div>
            ) : waiting.length === 0 ? (
              <div className="queue-empty">No hay más turnos programados.</div>
            ) : (
              waiting.slice(0, 8).map((appt) => (
                <QueueCard
                  key={appt._id || appt.id}
                  appt={appt}
                  onAction={changeStatus}
                  updating={updatingId === (appt._id || appt.id)}
                  compact
                />
              ))
            )}
          </div>
        </div>

        <div className="queue-refresh">
          <button className="btn btn-ghost btn-sm" onClick={loadQueue}>
            🔄 Actualizar manualmente
          </button>
          <span className="refresh-note">Se actualiza automáticamente cada 30 segundos</span>
        </div>
      </div>
    </div>
  )
}

function QueueCard({ appt, onAction, updating, compact }) {
  const id = appt._id || appt.id
  const transitions = VALID_TRANSITIONS[appt.status] || []

  const actionConfig = {
    in_service: { next: 'completed', label: '✅ Finalizar atención', cls: 'btn-primary' },
    checked_in: { next: 'in_service', label: '🦷 Llamar a atención', cls: 'btn-primary' },
    scheduled: { next: 'checked_in', label: '🪑 Registrar llegada', cls: 'btn-outline' },
  }

  const primaryAction = actionConfig[appt.status]

  return (
    <div className={`queue-card card ${compact ? 'compact' : ''}`}>
      <div className="qcard-top">
        <div>
          <strong className="qcard-name">{appt.patientName}</strong>
          <span className="qcard-service">{appt.service}</span>
        </div>
        {appt.scheduledDate && (
          <span className="qcard-time">
            {formatHoraVE(appt.scheduledDate)}
          </span>
        )}
      </div>

      {!compact && (
        <div className="qcard-actions">
          {primaryAction && transitions.includes(primaryAction.next) && (
            <button
              className={`btn btn-sm ${primaryAction.cls}`}
              style={{ flex: 1 }}
              onClick={() => onAction(appt, primaryAction.next)}
              disabled={updating}
            >
              {updating ? '⏳' : primaryAction.label}
            </button>
          )}
          {transitions.includes('no_show') && (
            <button
              className="btn btn-sm"
              style={{ background: 'var(--no-show-bg, var(--danger-light))', color: 'var(--danger)' }}
              onClick={() => onAction(appt, 'no_show')}
              disabled={updating}
              title="Ausente"
            >
              ❌
            </button>
          )}
          {transitions.includes('cancelled') && (
            <button
              className="btn btn-sm btn-ghost"
              onClick={() => onAction(appt, 'cancelled')}
              disabled={updating}
              title="Cancelar"
            >
              🚫
            </button>
          )}
        </div>
      )}

      {compact && (
        <div className="qcard-compact-actions">
          <StatusBadge status={appt.status} />
          {primaryAction && (
            <button
              className="btn btn-sm btn-ghost"
              onClick={() => onAction(appt, primaryAction.next)}
              disabled={updating}
            >
              {updating ? '…' : 'Registrar llegada'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
