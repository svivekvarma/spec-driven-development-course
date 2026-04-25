'use client'

import { Filter, ListX } from 'lucide-react'
import { DrillCard } from './drill-card'
import { EmptyState } from '@/components/shared/empty-state'
import { Button } from '@/components/ui/button'
import { useQueryState } from 'nuqs'
import type { DrillStatus, DrillType, TeamMember } from '@prisma/client'

interface Drill {
  id: string
  title: string
  type: DrillType
  status: DrillStatus
  durationMin: number | null
  assigneeId: string | null
  assignee: { id: string; name: string } | null
  description: string | null
  seasonId: string
}

interface DrillListProps {
  drills: Drill[]
  hasActiveFilters: boolean
  isCoach: boolean
  rosterMembers: TeamMember[]
}

function ClearFiltersButton() {
  const [, setStatus] = useQueryState('status')
  const [, setAssigneeId] = useQueryState('assigneeId')

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => {
        setStatus(null)
        setAssigneeId(null)
      }}
    >
      Clear Filters
    </Button>
  )
}

export function DrillList({ drills, hasActiveFilters, isCoach, rosterMembers }: DrillListProps) {
  if (drills.length === 0) {
    if (hasActiveFilters) {
      return (
        <EmptyState
          icon={Filter}
          title="No drills match your filters"
          description="Try adjusting or clearing the filters"
          action={<ClearFiltersButton />}
        />
      )
    }
    return (
      <EmptyState
        icon={ListX}
        title="No drills yet"
        description="Time to draw up some plays!"
      />
    )
  }

  return (
    <div className="space-y-3">
      {drills.map((drill) => (
        <DrillCard
          key={drill.id}
          drill={drill}
          isCoach={isCoach}
          rosterMembers={rosterMembers}
        />
      ))}
    </div>
  )
}
