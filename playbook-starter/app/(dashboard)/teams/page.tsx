import { PageHeader } from '@/components/layout/page-header'

export default function TeamsPage() {
  return (
    <div>
      <PageHeader title="Teams" description="Your teams will appear here." />
      <div className="rounded-lg border border-dashed border-slate-200 p-12 text-center">
        <p className="text-slate-500 text-sm">
          Build the Teams feature: spec it in specs/02-teams.md, then implement.
        </p>
      </div>
    </div>
  )
}
