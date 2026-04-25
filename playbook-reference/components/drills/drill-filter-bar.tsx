'use client'

import { useQueryState } from 'nuqs'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'
import type { TeamMember, DrillStatus } from '@prisma/client'

const STATUS_OPTIONS: { value: DrillStatus; label: string }[] = [
  { value: 'PLANNED', label: 'Planned' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'DONE', label: 'Done' },
]

interface DrillFilterBarProps {
  rosterMembers: TeamMember[]
}

export function DrillFilterBar({ rosterMembers }: DrillFilterBarProps) {
  const [status, setStatus] = useQueryState('status')
  const [assigneeId, setAssigneeId] = useQueryState('assigneeId')

  const hasFilters = !!(status || assigneeId)

  return (
    <div className="flex flex-wrap items-center gap-2 mb-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
      {/* Status filter buttons */}
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          className={cn(
            'h-7 px-3 text-xs',
            !status && 'bg-white shadow-sm border border-slate-200 text-slate-900'
          )}
          onClick={() => setStatus(null)}
        >
          All
        </Button>
        {STATUS_OPTIONS.map((opt) => (
          <Button
            key={opt.value}
            variant="ghost"
            size="sm"
            className={cn(
              'h-7 px-3 text-xs',
              status === opt.value && 'bg-white shadow-sm border border-slate-200 text-slate-900'
            )}
            onClick={() => setStatus(status === opt.value ? null : opt.value)}
          >
            {opt.label}
          </Button>
        ))}
      </div>

      {/* Assignee filter */}
      {rosterMembers.length > 0 && (
        <Select
          value={assigneeId ?? '__all__'}
          onValueChange={(v) => setAssigneeId(v === '__all__' ? null : v)}
        >
          <SelectTrigger className="h-7 w-44 text-xs">
            <SelectValue placeholder="Filter by player" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All Players</SelectItem>
            {rosterMembers.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {/* Clear filters */}
      {hasFilters && (
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-xs text-slate-500 hover:text-slate-700 ml-auto"
          onClick={() => {
            setStatus(null)
            setAssigneeId(null)
          }}
        >
          Clear filters
        </Button>
      )}
    </div>
  )
}
