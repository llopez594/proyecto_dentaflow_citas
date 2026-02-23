import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { todayVE, formatVE, formatHoraVE } from '../../services/dateUtils'
import { getAppointments } from '../../services/api'
import StatusBadge from '../../components/StatusBadge'
import './Dashboard.css'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    try {
      const today = todayVE()
      const { data: res } = await getAppointments({ date: today, limit: 5 })
      // Support both array response and { appointments, total, ... }
      const list = Array.isArray(res) ? res : (res.appointments || res.data || [])
      setData(list)
    } catch {
      setData([])
    } finally {
      setLoading(false)
    }
  }

  // Compute simple metrics from today's data
  const metrics = data ? {
    total: data.length,
    scheduled: data.filter(a => a.status === 'scheduled').length,
    inService: data.filter(a => a.status === 'in_service').length,
    completed: data.filter(a => a.status === 'completed').length,
    waiting: data.filter(a => a.status === 'checked_in').length,
  } : {}

  const todayStr = formatVE(new Date(), "EEEE d 'de' MMMM")

  return (
    <div>
      <div className="admin-page-header">
        <p className="dash-date">{todayStr}</p>
        <h1>Dashboard</h1>
        <p>Resumen del día de hoy</p>
      </div>

      <div className="admin-content">
        {/* Metric cards */}
        <div className="metrics-grid">
          {[
            { label: 'Turnos hoy', value: metrics.total ?? '–', icon: '📋', color: 'blue' },
            { label: 'Programados', value: metrics.scheduled ?? '–', icon: '📅', color: 'blue' },
            { label: 'En sala de espera', value: metrics.waiting ?? '–', icon: '🪑', color: 'purple' },
            { label: 'En atención', value: metrics.inService ?? '–', icon: '🦷', color: 'amber' },
            { label: 'Completados', value: metrics.completed ?? '–', icon: '✅', color: 'green' },
          ].map((m) => (
            <div key={m.label} className={`metric-card card metric-${m.color}`}>
              <span className="metric-icon">{m.icon}</span>
              <strong className="metric-value">{loading ? '…' : m.value}</strong>
              <span className="metric-label">{m.label}</span>
            </div>
          ))}
        </div>

        {/* Recent appointments */}
        <div className="dash-section card">
          <div className="dash-section-header">
            <h3>Últimos turnos de hoy</h3>
            <Link to="/admin/turnos" className="btn btn-ghost btn-sm">Ver todos</Link>
          </div>

          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : data && data.length > 0 ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Paciente</th>
                    <th>Servicio</th>
                    <th>Hora</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {data.slice(0, 5).map((appt) => (
                    <tr key={appt._id || appt.id}>
                      <td><strong>{appt.patientName}</strong></td>
                      <td>{appt.service}</td>
                      <td>
                        {appt.scheduledDate
                          ? formatHoraVE(appt.scheduledDate) + ' hs'
                          : '–'}
                      </td>
                      <td><StatusBadge status={appt.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <p>No hay turnos registrados para hoy.</p>
              <p className="empty-sub">Los turnos aparecerán aquí cuando se reserven.</p>
            </div>
          )}
        </div>

        {/* Quick links */}
        <div className="quick-links">
          <Link to="/admin/turnos" className="quick-link card">
            <span>📋</span>
            <div>
              <strong>Gestionar turnos</strong>
              <p>Ver y cambiar estados</p>
            </div>
          </Link>
          <Link to="/admin/cola" className="quick-link card">
            <span>🪑</span>
            <div>
              <strong>Cola de atención</strong>
              <p>Vista en tiempo real</p>
            </div>
          </Link>
          <Link to="/turno" target="_blank" className="quick-link card">
            <span>📅</span>
            <div>
              <strong>Sitio público</strong>
              <p>Ver como paciente</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
