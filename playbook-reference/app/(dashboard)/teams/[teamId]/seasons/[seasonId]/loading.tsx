import { LoadingSkeleton } from '@/components/shared/loading-skeleton'

export default function Loading() {
  return (
    <div>
      <div className="h-8 w-48 bg-slate-200 rounded animate-pulse mb-6" />
      <LoadingSkeleton count={4} />
    </div>
  )
}
