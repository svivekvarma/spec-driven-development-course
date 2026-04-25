import { DRILL_TYPE_LABELS } from '@/lib/constants'
import type { DrillType } from '@prisma/client'

const TYPE_CLASSES: Record<DrillType, string> = {
  CONDITIONING: 'bg-orange-100 text-orange-700',
  SKILL: 'bg-blue-100 text-blue-700',
  TACTICAL: 'bg-purple-100 text-purple-700',
  SCRIMMAGE: 'bg-red-100 text-red-700',
  WARMUP: 'bg-green-100 text-green-700',
  COOLDOWN: 'bg-teal-100 text-teal-700',
  OTHER: 'bg-slate-100 text-slate-700',
}

interface DrillTypeBadgeProps {
  type: DrillType
}

export function DrillTypeBadge({ type }: DrillTypeBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${TYPE_CLASSES[type]}`}
    >
      {DRILL_TYPE_LABELS[type]}
    </span>
  )
}
