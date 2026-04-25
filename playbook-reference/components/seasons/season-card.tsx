import Link from 'next/link'
import { CalendarDays, ClipboardList } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { SEASON_STATUS_LABELS } from '@/lib/constants'
import type { SeasonStatus } from '@prisma/client'

const STATUS_BADGE_CLASSES: Record<SeasonStatus, string> = {
  UPCOMING: 'bg-blue-100 text-blue-700 border-blue-200',
  ACTIVE: 'bg-green-100 text-green-700 border-green-200',
  COMPLETED: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  ARCHIVED: 'bg-slate-100 text-slate-600 border-slate-200',
}

interface SeasonCardProps {
  season: {
    id: string
    name: string
    status: SeasonStatus
    startDate?: Date | null
    endDate?: Date | null
    _count: {
      drills: number
    }
  }
  teamId: string
}

export function SeasonCard({ season, teamId }: SeasonCardProps) {
  const formatDate = (d: Date | null | undefined) =>
    d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : null

  const start = formatDate(season.startDate)
  const end = formatDate(season.endDate)

  return (
    <Link href={`/teams/${teamId}/seasons/${season.id}`} className="block group">
      <Card className="h-full transition-all group-hover:border-amber-300 group-hover:shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-base font-semibold text-slate-900 line-clamp-2">
              {season.name}
            </CardTitle>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${STATUS_BADGE_CLASSES[season.status]}`}
            >
              {SEASON_STATUS_LABELS[season.status]}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-1 text-sm text-slate-500">
            {(start || end) && (
              <p className="flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5" />
                {start && end ? `${start} – ${end}` : start ?? end}
              </p>
            )}
            <p className="flex items-center gap-1">
              <ClipboardList className="h-3.5 w-3.5" />
              {season._count.drills} {season._count.drills === 1 ? 'drill' : 'drills'}
            </p>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
