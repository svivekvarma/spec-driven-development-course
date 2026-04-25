'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { MoreHorizontal, Clock, User } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { DrillTypeBadge } from './drill-type-badge'
import { DrillStatusBadge } from './drill-status-badge'
import { EditDrillSheet } from './edit-drill-sheet'
import { useToast } from '@/components/ui/use-toast'
import { actionSoftDeleteDrill } from '@/lib/actions/drill-actions'
import type { DrillStatus, DrillType, TeamMember } from '@prisma/client'

interface Drill {
  id: string
  title: string
  type: DrillType
  status: DrillStatus
  durationMin: number | null
  description: string | null
  assigneeId: string | null
  assignee: { id: string; name: string } | null
  seasonId: string
}

interface DrillCardProps {
  drill: Drill
  isCoach: boolean
  rosterMembers: TeamMember[]
}

export function DrillCard({ drill, isCoach, rosterMembers }: DrillCardProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isPending, startTransition] = useTransition()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [editOpen, setEditOpen] = useState(false)

  function handleDelete() {
    startTransition(async () => {
      const result = await actionSoftDeleteDrill(drill.id)
      if (result.success) {
        toast({ title: 'Drill deleted' })
        router.refresh()
      } else {
        toast({ title: 'Error', description: result.error, variant: 'destructive' })
      }
      setConfirmDelete(false)
    })
  }

  return (
    <>
      <Card>
        <CardContent className="py-4 px-4">
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="font-medium text-slate-900 text-sm">{drill.title}</span>
                <DrillTypeBadge type={drill.type} />
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500 flex-wrap">
                <DrillStatusBadge
                  drillId={drill.id}
                  status={drill.status}
                  isCoach={isCoach}
                />
                <span className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  {drill.assignee?.name ?? 'Unassigned'}
                </span>
                {drill.durationMin && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {drill.durationMin} min
                  </span>
                )}
              </div>
              {drill.description && (
                <p className="mt-1.5 text-xs text-slate-400 line-clamp-2">{drill.description}</p>
              )}
            </div>

            {isCoach && (
              <div className="shrink-0">
                {confirmDelete ? (
                  <div className="flex items-center gap-1">
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={handleDelete}
                      disabled={isPending}
                      className="h-7 text-xs px-2"
                    >
                      {isPending ? '...' : 'Delete'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setConfirmDelete(false)}
                      className="h-7 text-xs px-2"
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Drill actions</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setEditOpen(true)}>
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-red-600 focus:text-red-600"
                        onClick={() => setConfirmDelete(true)}
                      >
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <EditDrillSheet
        drill={drill}
        rosterMembers={rosterMembers}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
    </>
  )
}
