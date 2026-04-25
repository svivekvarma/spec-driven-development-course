import { SEASON_STATUS_LABELS } from '@/lib/constants'
import type { SeasonStatus } from '@prisma/client'

const STATUS_CLASSES: Record<SeasonStatus, string> = {
  UPCOMING: 'bg-blue-100 text-blue-700',
  ACTIVE: 'bg-green-100 text-green-700',
  COMPLETED: 'bg-emerald-100 text-emerald-700',
  ARCHIVED: 'bg-slate-100 text-slate-600',
}

interface SeasonStatusBadgeProps {
  status: SeasonStatus
}

export function SeasonStatusBadge({ status }: SeasonStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_CLASSES[status]}`}
    >
      {SEASON_STATUS_LABELS[status]}
    </span>
  )
}
