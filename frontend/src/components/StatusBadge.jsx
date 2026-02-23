import { STATUS_LABELS, getStatusIcon } from '../services/constants'

export default function StatusBadge({ status }) {
  if (!status) return null
  return (
    <span className={`badge badge-${status}`}>
      <span>{getStatusIcon(status)}</span>
      {STATUS_LABELS[status] || status}
    </span>
  )
}
