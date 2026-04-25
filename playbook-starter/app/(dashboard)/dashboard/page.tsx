import { PageHeader } from '@/components/layout/page-header'

export default function DashboardPage() {
  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Welcome to PlayBook. Start by creating your first team."
      />
      <div className="rounded-lg border border-dashed border-slate-200 p-12 text-center">
        <p className="text-slate-500 text-sm">
          Your dashboard will show team stats, active seasons, and upcoming drills once you build those features.
        </p>
      </div>
    </div>
  )
}
