import { auth } from '@clerk/nextjs/server'
import { redirect, notFound } from 'next/navigation'
import { PageHeader } from '@/components/layout/page-header'
import { DrillList } from '@/components/drills/drill-list'
import { CreateDrillSheet } from '@/components/drills/create-drill-sheet'
import { DrillFilterBar } from '@/components/drills/drill-filter-bar'
import { SeasonStatusBadge } from '@/components/seasons/season-status-badge'
import { dbGetSeasonById } from '@/lib/db/seasons'
import { dbGetDrillsBySeason } from '@/lib/db/drills'
import { dbGetUserRoleInTeam } from '@/lib/db/teams'
import { DrillStatus } from '@prisma/client'

export default async function SeasonDetailPage({
  params,
  searchParams,
}: {
  params: { teamId: string; seasonId: string }
  searchParams: { status?: string; assigneeId?: string }
}) {
  const { userId } = auth()
  if (!userId) redirect('/sign-in')

  const season = await dbGetSeasonById(params.seasonId)
  if (!season || season.teamId !== params.teamId) notFound()

  const member = await dbGetUserRoleInTeam(params.teamId, userId)
  if (!member) redirect('/teams')

  const isCoach = member.role === 'HEAD_COACH' || member.role === 'ASSISTANT_COACH'

  // Build filters from search params
  const filters: { status?: DrillStatus; assigneeId?: string } = {}
  const validStatuses: DrillStatus[] = ['PLANNED', 'ACTIVE', 'DONE']
  if (searchParams.status && validStatuses.includes(searchParams.status as DrillStatus)) {
    filters.status = searchParams.status as DrillStatus
  }
  if (searchParams.assigneeId) {
    filters.assigneeId = searchParams.assigneeId
  }

  const drills = await dbGetDrillsBySeason(params.seasonId, filters)
  const rosterMembers = season.team.members

  const hasActiveFilters = !!(searchParams.status || searchParams.assigneeId)

  return (
    <div>
      <div className="flex items-center gap-3 mb-2">
        <h1 className="text-2xl font-bold text-slate-900">{season.name}</h1>
        <SeasonStatusBadge status={season.status} />
      </div>
      {season.startDate && (
        <p className="text-sm text-slate-500 mb-6">
          {new Date(season.startDate).toLocaleDateString()}
          {season.endDate && ` – ${new Date(season.endDate).toLocaleDateString()}`}
        </p>
      )}

      <DrillFilterBar rosterMembers={rosterMembers} />

      <PageHeader
        title="Drills"
        action={
          isCoach ? (
            <CreateDrillSheet seasonId={params.seasonId} rosterMembers={rosterMembers} />
          ) : null
        }
      />

      <DrillList
        drills={drills}
        hasActiveFilters={hasActiveFilters}
        isCoach={isCoach}
        rosterMembers={rosterMembers}
      />
    </div>
  )
}
