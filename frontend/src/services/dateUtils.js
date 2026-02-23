import { format, toZonedTime } from 'date-fns-tz'
import { addDays } from 'date-fns'
import { es } from 'date-fns/locale'

export const TZ = 'America/Caracas'

// "2025-02-23" — hoy en Venezuela
export function todayVE() {
    return format(new Date(), 'yyyy-MM-dd', { timeZone: TZ })
}

// fecha mínima y máxima para el input date del formulario
export const MIN_DATE = format(new Date(), 'yyyy-MM-dd', { timeZone: TZ })
export const MAX_DATE = format(
    toZonedTime(addDays(new Date(), 60), TZ),
    'yyyy-MM-dd',
    { timeZone: TZ }
)

// Mostrar fecha completa: "23 de febrero de 2025 – 10:00 hs"
export function formatVE(date, pattern = "d 'de' MMMM 'de' yyyy") {
    return format(toZonedTime(new Date(date), TZ), pattern, {
        timeZone: TZ,
        locale: es,
    })
}

// Mostrar solo hora: "10:00"
export function formatHoraVE(date) {
    return format(toZonedTime(new Date(date), TZ), 'HH:mm', { timeZone: TZ })
}

// Mostrar fecha corta: "23/02/2025"
export function formatFechaVE(date) {
    return format(toZonedTime(new Date(date), TZ), 'dd/MM/yyyy', { timeZone: TZ })
}