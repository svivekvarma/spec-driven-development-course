'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { MoreHorizontal, Mail, Calendar } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { useToast } from '@/components/ui/use-toast'
import { actionRemoveFromRoster } from '@/lib/actions/roster-actions'
import type { TeamMember, TeamRole } from '@prisma/client'

const ROLE_BADGE_CLASSES: Record<TeamRole, string> = {
  HEAD_COACH: 'bg-amber-100 text-amber-800',
  ASSISTANT_COACH: 'bg-blue-100 text-blue-700',
  PLAYER: 'bg-slate-100 text-slate-700',
}

const ROLE_LABELS: Record<TeamRole, string> = {
  HEAD_COACH: 'Head Coach',
  ASSISTANT_COACH: 'Asst. Coach',
  PLAYER: 'Player',
}

interface RosterMemberCardProps {
  member: TeamMember
  currentUserRole: TeamRole
}

export function RosterMemberCard({ member, currentUserRole }: RosterMemberCardProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isPending, startTransition] = useTransition()
  const [confirmRemove, setConfirmRemove] = useState(false)

  const canRemove =
    (currentUserRole === 'HEAD_COACH' || currentUserRole === 'ASSISTANT_COACH') &&
    member.role !== 'HEAD_COACH'

  function handleRemove() {
    startTransition(async () => {
      const result = await actionRemoveFromRoster(member.id)
      if (result.success) {
        toast({ title: 'Member removed' })
        router.refresh()
      } else {
        toast({ title: 'Error', description: result.error, variant: 'destructive' })
      }
      setConfirmRemove(false)
    })
  }

  return (
    <Card>
      <CardContent className="py-4 px-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium text-slate-900 text-sm truncate">{member.name}</span>
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium shrink-0 ${ROLE_BADGE_CLASSES[member.role]}`}
              >
                {ROLE_LABELS[member.role]}
              </span>
            </div>
            {member.email && (
              <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                <Mail className="h-3 w-3 shrink-0" />
                {member.email}
              </p>
            )}
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
              <Calendar className="h-3 w-3" />
              Joined {new Date(member.joinedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
            </p>
          </div>

          {canRemove && (
            <div className="shrink-0">
              {confirmRemove ? (
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={handleRemove}
                    disabled={isPending}
                    className="h-7 text-xs px-2"
                  >
                    {isPending ? '...' : 'Remove'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setConfirmRemove(false)}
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
                      <span className="sr-only">Member actions</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      className="text-red-600 focus:text-red-600"
                      onClick={() => setConfirmRemove(true)}
                    >
                      Remove from team
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
