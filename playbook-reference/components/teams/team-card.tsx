import Link from 'next/link'
import { Users, CalendarDays } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { SPORT_TYPE_LABELS } from '@/lib/constants'
import type { SportType } from '@prisma/client'

interface TeamCardProps {
  team: {
    id: string
    name: string
    sportType: SportType
    description?: string | null
    _count: {
      members: number
      seasons: number
    }
  }
}

export function TeamCard({ team }: TeamCardProps) {
  return (
    <Link href={`/teams/${team.id}`} className="block group">
      <Card className="h-full transition-all group-hover:border-amber-300 group-hover:shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-base font-semibold text-slate-900 line-clamp-2">
              {team.name}
            </CardTitle>
            <Badge variant="secondary" className="shrink-0 text-xs">
              {SPORT_TYPE_LABELS[team.sportType]}
            </Badge>
          </div>
          {team.description && (
            <p className="text-sm text-slate-500 line-clamp-2 mt-1">{team.description}</p>
          )}
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {team._count.members} {team._count.members === 1 ? 'member' : 'members'}
            </span>
            <span className="flex items-center gap-1">
              <CalendarDays className="h-4 w-4" />
              {team._count.seasons} {team._count.seasons === 1 ? 'season' : 'seasons'}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
