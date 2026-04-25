import { auth } from '@clerk/nextjs/server'
import { PageHeader } from '@/components/layout/page-header'
import { TeamList } from '@/components/teams/team-list'
import { CreateTeamSheet } from '@/components/teams/create-team-sheet'
import { dbGetTeamsByUser } from '@/lib/db/teams'

export default async function TeamsPage() {
  const { userId } = auth()
  if (!userId) return null

  const teams = await dbGetTeamsByUser(userId)

  return (
    <div>
      <PageHeader
        title="Teams"
        description="Manage your teams and rosters."
        action={<CreateTeamSheet />}
      />
      <TeamList teams={teams} />
    </div>
  )
}
