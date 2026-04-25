import { auth } from '@clerk/nextjs/server'
import Link from 'next/link'
import { Users, CalendarCheck, ClipboardList } from 'lucide-react'
import { PageHeader } from '@/components/layout/page-header'
import { StatCard } from '@/components/layout/stat-card'
import { dbGetDashboardStats } from '@/lib/db/dashboard'

export default async function DashboardPage() {
  const { userId } = auth()
  if (!userId) return null

  const stats = await dbGetDashboardStats(userId)

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Welcome back! Here's what's happening with your teams."
      />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatCard
          icon={Users}
          label="Teams"
          value={stats.teamCount}
          href="/teams"
        />
        <StatCard
          icon={CalendarCheck}
          label="Active Seasons"
          value={stats.activeSeasonCount}
        />
        <StatCard
          icon={ClipboardList}
          label="Planned Drills"
          value={stats.plannedDrillCount}
        />
      </div>
      <div className="mt-6">
        <Link
          href="/teams"
          className="text-sm font-medium text-amber-600 hover:text-amber-700 underline underline-offset-4"
        >
          View all teams →
        </Link>
      </div>
    </div>
  )
}
