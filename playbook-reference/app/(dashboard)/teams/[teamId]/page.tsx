import { auth } from '@clerk/nextjs/server'
import { redirect, notFound } from 'next/navigation'
import { PageHeader } from '@/components/layout/page-header'
import { TeamList } from '@/components/teams/team-list'
import { SeasonCard } from '@/components/seasons/season-card'
import { RosterMemberCard } from '@/components/roster/roster-member-card'
import { CreateSeasonSheet } from '@/components/seasons/create-season-sheet'
import { InvitePlayerSheet } from '@/components/roster/invite-player-sheet'
import { EmptyState } from '@/components/shared/empty-state'
import { dbGetTeamById, dbGetUserRoleInTeam } from '@/lib/db/teams'
import { Badge } from '@/components/ui/badge'
import { SPORT_TYPE_LABELS } from '@/lib/constants'
import { CalendarDays, Users } from 'lucide-react'

export default async function TeamDetailPage({
  params,
}: {
  params: { teamId: string }
}) {
  const { userId } = auth()
  if (!userId) redirect('/sign-in')

  const team = await dbGetTeamById(params.teamId)
  if (!team) notFound()

  const member = await dbGetUserRoleInTeam(params.teamId, userId)
  if (!member) redirect('/teams')

  const isCoach = member.role === 'HEAD_COACH' || member.role === 'ASSISTANT_COACH'

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-slate-900">{team.name}</h1>
            <Badge variant="secondary">{SPORT_TYPE_LABELS[team.sportType]}</Badge>
          </div>
          {team.description && (
            <p className="text-sm text-slate-500">{team.description}</p>
          )}
        </div>
      </div>

      {/* Seasons Section */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <CalendarDays className="h-5 w-5" />
            Seasons
          </h2>
          {isCoach && <CreateSeasonSheet teamId={params.teamId} />}
        </div>
        {team.seasons.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No seasons yet"
            description={isCoach ? 'Create your first season to get started.' : 'No seasons have been created yet.'}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {team.seasons.map((season) => (
              <SeasonCard
                key={season.id}
                season={season}
                teamId={params.teamId}
              />
            ))}
          </div>
        )}
      </section>

      {/* Roster Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <Users className="h-5 w-5" />
            Roster ({team.members.length})
          </h2>
          {isCoach && <InvitePlayerSheet teamId={params.teamId} />}
        </div>
        {team.members.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No members yet"
            description="Invite players and coaches to join your team."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {team.members.map((m) => (
              <RosterMemberCard
                key={m.id}
                member={m}
                currentUserRole={member.role}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
