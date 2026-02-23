import { Router } from 'express'
import {
  getAll,
  getMetrics,
  getOne,
  getStatus,
  create,
  updateStatus,
  checkIn,
  remove,
} from '../controllers/appointments.controller'
import { authenticate } from '../middlewares/auth.middleware'

const router = Router()

// ── Rutas públicas (sin token) ────────────────────────────
// POST  /api/appointments          → reservar turno
router.post('/', create)

// GET   /api/appointments/:id/status → consultar estado (paciente)
router.get('/:id/status', getStatus)

// PATCH /api/appointments/:id/checkin → confirmar llegada (paciente)
router.patch('/:id/checkin', checkIn)

// ── Rutas protegidas (requieren token de admin/staff) ─────
router.use(authenticate)

// GET   /api/appointments/metrics  → métricas del día
router.get('/metrics', getMetrics)

// GET   /api/appointments          → listar con filtros
router.get('/', getAll)

// GET   /api/appointments/:id      → detalle completo
router.get('/:id', getOne)

// PATCH /api/appointments/:id/status → cambiar estado
router.patch('/:id/status', updateStatus)

// DELETE /api/appointments/:id     → eliminar
router.delete('/:id', remove)

export default router
