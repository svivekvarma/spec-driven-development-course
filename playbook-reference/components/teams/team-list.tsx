import { Users } from 'lucide-react'
import { TeamCard } from './team-card'
import { EmptyState } from '@/components/shared/empty-state'
import type { SportType } from '@prisma/client'

interface Team {
  id: string
  name: string
  sportType: SportType
  description?: string | null
  _count: {
    members: number
    seasons: number
  }
}

interface TeamListProps {
  teams: Team[]
}

export function TeamList({ teams }: TeamListProps) {
  if (teams.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No teams yet"
        description="Create your first team to get started managing your players and seasons."
      />
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {teams.map((team) => (
        <TeamCard key={team.id} team={team} />
      ))}
    </div>
  )
}
