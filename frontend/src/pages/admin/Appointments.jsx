import { useState, useEffect, useCallback } from 'react'
import { todayVE, formatFechaVE, formatHoraVE } from '../../services/dateUtils'
import toast from 'react-hot-toast'
import StatusBadge from '../../components/StatusBadge'
import {
  getAppointments,
  updateAppointmentStatus,
  deleteAppointment,
} from '../../services/api'
import {
  STATUS_LABELS,
  STATUS_ORDER,
  VALID_TRANSITIONS,
} from '../../services/constants'
import './Appointments.css'

export default function Appointments() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    date: todayVE(),
    status: '',
    search: '',
  })
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [statusModal, setStatusModal] = useState(null) // { appt }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = {}
      if (filters.date) params.date = filters.date
      if (filters.status) params.status = filters.status
      if (filters.search) params.search = filters.search
      const { data } = await getAppointments(params)
      const list = Array.isArray(data) ? data : (data.appointments || data.data || [])
      setAppointments(list)
    } catch {
      toast.error('Error al cargar los turnos')
      setAppointments([])
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { load() }, [load])

  async function changeStatus(apptId, newStatus) {
    try {
      const { data } = await updateAppointmentStatus(apptId, newStatus)
      setAppointments((prev) =>
        prev.map((a) => ((a._id || a.id) === apptId ? { ...a, ...data } : a))
      )
      toast.success(`Estado actualizado: ${STATUS_LABELS[newStatus]}`)
      setStatusModal(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo actualizar el estado')
    }
  }

  async function handleDelete(id) {
    try {
      await deleteAppointment(id)
      setAppointments((prev) => prev.filter((a) => (a._id || a.id) !== id))
      toast.success('Turno eliminado')
      setConfirmDelete(null)
    } catch {
      toast.error('No se pudo eliminar el turno')
    }
  }

  function handleFilterChange(e) {
    const { name, value } = e.target
    setFilters((f) => ({ ...f, [name]: value }))
  }

  return (
    <div>
      <div className="admin-page-header">
        <h1>Gestión de turnos</h1>
        <p>Visualizá y gestioná todos los turnos registrados</p>
      </div>

      <div className="admin-content">
        {/* Filters */}
        <div className="filters-bar card">
          <div className="filter-group">
            <label className="form-label">Fecha</label>
            <input
              type="date"
              name="date"
              value={filters.date}
              onChange={handleFilterChange}
              className="form-control"
            />
          </div>
          <div className="filter-group">
            <label className="form-label">Estado</label>
            <select name="status" value={filters.status} onChange={handleFilterChange} className="form-control">
              <option value="">Todos</option>
              {STATUS_ORDER.map((s) => (
                <option key={s} value={s}>{STATUS_LABELS[s]}</option>
              ))}
            </select>
          </div>
          <div className="filter-group filter-search">
            <label className="form-label">Buscar</label>
            <input
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Nombre o servicio..."
              className="form-control"
            />
          </div>
          <button className="btn btn-ghost btn-sm filter-btn" onClick={load}>🔄 Actualizar</button>
        </div>

        {/* Table */}
        <div className="card">
          <div className="table-toolbar">
            <span className="table-count">
              {loading ? 'Cargando…' : `${appointments.length} turno${appointments.length !== 1 ? 's' : ''}`}
            </span>
          </div>

          {loading ? (
            <div className="loading-center"><div className="spinner" /></div>
          ) : appointments.length === 0 ? (
            <div className="empty-state" style={{ padding: '48px 24px' }}>
              <p>No hay turnos con los filtros seleccionados.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Paciente</th>
                    <th>Servicio</th>
                    <th>Fecha / Hora</th>
                    <th>Contacto</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((appt) => {
                    const id = appt._id || appt.id
                    return (
                      <tr key={id}>
                        <td>
                          <strong>{appt.patientName}</strong>
                          {appt.dni && <div className="cell-sub">DNI: {appt.dni}</div>}
                        </td>
                        <td>{appt.service}</td>
                        <td>
                          {appt.scheduledDate ? (
                            <>
                              <div>{formatFechaVE(appt.scheduledDate)}</div>
                              <div className="cell-sub">{formatHoraVE(appt.scheduledDate)} hs</div>
                            </>
                          ) : '–'}
                        </td>
                        <td>
                          {appt.email && <div className="cell-sub">{appt.email}</div>}
                          {appt.phone && <div className="cell-sub">{appt.phone}</div>}
                        </td>
                        <td><StatusBadge status={appt.status} /></td>
                        <td>
                          <div className="action-buttons">
                            {VALID_TRANSITIONS[appt.status]?.length > 0 && (
                              <button
                                className="btn btn-ghost btn-sm"
                                onClick={() => setStatusModal({ appt })}
                              >
                                Cambiar estado
                              </button>
                            )}
                            <button
                              className="btn btn-sm"
                              style={{ background: 'var(--danger-light)', color: 'var(--danger)' }}
                              onClick={() => setConfirmDelete(id)}
                            >
                              🗑
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Status change modal */}
      {statusModal && (
        <div className="modal-overlay" onClick={() => setStatusModal(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Cambiar estado del turno</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setStatusModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-muted)', marginBottom: '16px', fontSize: '0.9rem' }}>
                Paciente: <strong>{statusModal.appt.patientName}</strong> — {statusModal.appt.service}
              </p>
              <p style={{ marginBottom: '8px', fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Estado actual: <StatusBadge status={statusModal.appt.status} />
              </p>
              <p style={{ margin: '16px 0 10px', fontWeight: 600, fontSize: '0.88rem' }}>Seleccioná el nuevo estado:</p>
              <div className="status-options">
                {VALID_TRANSITIONS[statusModal.appt.status]?.map((s) => (
                  <button
                    key={s}
                    className={`status-option-btn badge badge-${s}`}
                    onClick={() => changeStatus(statusModal.appt._id || statusModal.appt.id, s)}
                  >
                    {STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm modal */}
      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Eliminar turno</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setConfirmDelete(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p>¿Estás seguro de que querés eliminar este turno? Esta acción no se puede deshacer.</p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setConfirmDelete(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={() => handleDelete(confirmDelete)}>Eliminar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
