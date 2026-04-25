'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { DRILL_STATUS_LABELS, DRILL_STATUS_BADGE_CLASSES } from '@/lib/constants'
import { actionUpdateDrillStatus } from '@/lib/actions/drill-actions'
import { useToast } from '@/components/ui/use-toast'
import type { DrillStatus } from '@prisma/client'

const STATUS_CYCLE: Record<DrillStatus, DrillStatus> = {
  PLANNED: 'ACTIVE',
  ACTIVE: 'DONE',
  DONE: 'PLANNED',
}

interface DrillStatusBadgeProps {
  drillId: string
  status: DrillStatus
  isCoach: boolean
}

export function DrillStatusBadge({ drillId, status, isCoach }: DrillStatusBadgeProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isPending, startTransition] = useTransition()

  const badgeClass = DRILL_STATUS_BADGE_CLASSES[status]
  const label = DRILL_STATUS_LABELS[status]

  if (!isCoach) {
    return (
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${badgeClass}`}>
        {label}
      </span>
    )
  }

  function handleClick() {
    const nextStatus = STATUS_CYCLE[status]
    startTransition(async () => {
      const result = await actionUpdateDrillStatus(drillId, nextStatus)
      if (result.success) {
        router.refresh()
      } else {
        toast({ title: 'Error', description: result.error, variant: 'destructive' })
      }
    })
  }

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      title={`Click to advance to ${DRILL_STATUS_LABELS[STATUS_CYCLE[status]]}`}
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium cursor-pointer hover:opacity-80 transition-opacity disabled:opacity-50 ${badgeClass}`}
    >
      {isPending ? '...' : label}
    </button>
  )
}
