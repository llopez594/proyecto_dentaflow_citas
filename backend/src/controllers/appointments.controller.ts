import { Request, Response } from 'express'
import { Op } from 'sequelize'
import { Appointment } from '../models'
import { AppointmentStatus } from '../models/Appointment'

// ── Transiciones válidas ──────────────────────────────────
const VALID_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  scheduled: ['checked_in', 'no_show', 'cancelled'],
  checked_in: ['in_service', 'no_show', 'cancelled'],
  in_service: ['completed'],
  completed: [],
  no_show: [],
  cancelled: [],
}

// ── Helpers ───────────────────────────────────────────────
function getDateRange(dateStr: string) {
  const start = new Date(`${dateStr}T00:00:00-04:00`)
  const end = new Date(`${dateStr}T23:59:59.999-04:00`)
  return { [Op.between]: [start, end] }
}

function todayVE(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Caracas' })
}


// ── GET /api/appointments ─────────────────────────────────
export async function getAll(req: Request, res: Response): Promise<void> {
  try {
    const { date, status, search, limit = 100, offset = 0 } = req.query

    const where: Record<string, unknown> = {}

    if (date) where.scheduledDate = getDateRange(date as string)
    if (status) where.status = status

    if (search) {
      where[Op.or as unknown as string] = [
        { patientName: { [Op.like]: `%${search}%` } },
        { service: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ]
    }

    const { rows: appointments, count: total } = await Appointment.findAndCountAll({
      where,
      order: [['scheduledDate', 'ASC']],
      limit: Number(limit),
      offset: Number(offset),
    })

    res.json({ appointments, total })
  } catch (err) {
    res.status(500).json({ message: 'Error al obtener turnos' })
  }
}

// ── GET /api/appointments/metrics ────────────────────────
export async function getMetrics(req: Request, res: Response): Promise<void> {
  try {
    const today = todayVE()
    const where = { scheduledDate: getDateRange(today) }

    const [total, scheduled, checkedIn, inService, completed, noShow, cancelled] =
      await Promise.all([
        Appointment.count({ where }),
        Appointment.count({ where: { ...where, status: 'scheduled' } }),
        Appointment.count({ where: { ...where, status: 'checked_in' } }),
        Appointment.count({ where: { ...where, status: 'in_service' } }),
        Appointment.count({ where: { ...where, status: 'completed' } }),
        Appointment.count({ where: { ...where, status: 'no_show' } }),
        Appointment.count({ where: { ...where, status: 'cancelled' } }),
      ])

    res.json({ total, scheduled, checkedIn, inService, completed, noShow, cancelled })
  } catch {
    res.status(500).json({ message: 'Error al obtener métricas' })
  }
}

// ── GET /api/appointments/:id ─────────────────────────────
export async function getOne(req: Request, res: Response): Promise<void> {
  try {
    const appt = await Appointment.findByPk(req.params.id)
    if (!appt) {
      res.status(404).json({ message: 'Turno no encontrado' })
      return
    }
    res.json(appt)
  } catch {
    res.status(500).json({ message: 'Error al obtener el turno' })
  }
}

// ── GET /api/appointments/:id/status  (público) ───────────
export async function getStatus(req: Request, res: Response): Promise<void> {
  try {
    const appt = await Appointment.findByPk(req.params.id, {
      attributes: [
        'id', 'patientName', 'service', 'scheduledDate',
        'status', 'notes', 'checkedInAt', 'serviceStartAt', 'completedAt',
      ],
    })
    if (!appt) {
      res.status(404).json({ message: 'Turno no encontrado' })
      return
    }
    res.json(appt)
  } catch {
    res.status(500).json({ message: 'Error al obtener el estado' })
  }
}

// ── POST /api/appointments ────────────────────────────────
export async function create(req: Request, res: Response): Promise<void> {
  try {
    const { patientName, email, phone, dni, service, scheduledDate, notes } = req.body

    if (!patientName || !email || !phone || !service || !scheduledDate) {
      res.status(400).json({ message: 'Faltan campos obligatorios' })
      return
    }

    const appt = await Appointment.create({
      patientName,
      email,
      phone,
      dni: dni || null,
      service,
      scheduledDate: new Date(scheduledDate),
      notes: notes || null,
      status: 'scheduled',
    })

    res.status(201).json(appt)
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'SequelizeValidationError') {
      res.status(400).json({ message: 'Datos inválidos', detail: err.message })
      return
    }
    res.status(500).json({ message: 'Error al crear el turno' })
  }
}

// ── PATCH /api/appointments/:id/status ───────────────────
export async function updateStatus(req: Request, res: Response): Promise<void> {
  try {
    const { status } = req.body as { status: AppointmentStatus }
    const appt = await Appointment.findByPk(req.params.id)

    if (!appt) {
      res.status(404).json({ message: 'Turno no encontrado' })
      return
    }

    const allowed = VALID_TRANSITIONS[appt.status]
    if (!allowed.includes(status)) {
      res.status(400).json({
        message: `Transición inválida: ${appt.status} → ${status}`,
        allowed,
      })
      return
    }

    // Registrar timestamps de eventos
    const now = new Date()
    if (status === 'checked_in') appt.checkedInAt = now
    if (status === 'in_service') appt.serviceStartAt = now
    if (status === 'completed') appt.completedAt = now

    appt.status = status
    await appt.save()

    res.json(appt)
  } catch {
    res.status(500).json({ message: 'Error al actualizar el estado' })
  }
}

// ── PATCH /api/appointments/:id/checkin  (público) ────────
export async function checkIn(req: Request, res: Response): Promise<void> {
  try {
    const appt = await Appointment.findByPk(req.params.id)

    if (!appt) {
      res.status(404).json({ message: 'Turno no encontrado' })
      return
    }

    if (appt.status !== 'scheduled') {
      res.status(400).json({ message: `El turno ya está en estado: ${appt.status}` })
      return
    }

    appt.status = 'checked_in'
    appt.checkedInAt = new Date()
    await appt.save()

    res.json(appt)
  } catch {
    res.status(500).json({ message: 'Error al registrar llegada' })
  }
}

// ── DELETE /api/appointments/:id ─────────────────────────
export async function remove(req: Request, res: Response): Promise<void> {
  try {
    const appt = await Appointment.findByPk(req.params.id)
    if (!appt) {
      res.status(404).json({ message: 'Turno no encontrado' })
      return
    }
    await appt.destroy()
    res.json({ message: 'Turno eliminado correctamente' })
  } catch {
    res.status(500).json({ message: 'Error al eliminar el turno' })
  }
}
