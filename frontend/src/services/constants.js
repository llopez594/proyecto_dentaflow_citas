export const STATUS_LABELS = {
  scheduled:  'Programado',
  checked_in: 'En sala',
  in_service: 'En atención',
  completed:  'Completado',
  no_show:    'Ausente',
  cancelled:  'Cancelado',
}

export const STATUS_ORDER = [
  'scheduled',
  'checked_in',
  'in_service',
  'completed',
  'no_show',
  'cancelled',
]

export const VALID_TRANSITIONS = {
  scheduled:  ['checked_in', 'no_show', 'cancelled'],
  checked_in: ['in_service', 'no_show', 'cancelled'],
  in_service: ['completed'],
  completed:  [],
  no_show:    [],
  cancelled:  [],
}

export function canTransitionTo(current, next) {
  return VALID_TRANSITIONS[current]?.includes(next) ?? false
}

export function getStatusIcon(status) {
  const icons = {
    scheduled:  '📅',
    checked_in: '🪑',
    in_service: '🦷',
    completed:  '✅',
    no_show:    '❌',
    cancelled:  '🚫',
  }
  return icons[status] || '❓'
}

export const SERVICES = [
  'Consulta general',
  'Limpieza dental',
  'Extracción',
  'Ortodoncia',
  'Endodoncia',
  'Blanqueamiento',
  'Implantes',
  'Tratamiento de caries',
]

export const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30',
  '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30',
]
