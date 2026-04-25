import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: number
  href?: string
}

export function StatCard({ icon: Icon, label, value, href }: StatCardProps) {
  const content = (
    <Card className={cn('transition-colors', href && 'hover:border-amber-300')}>
      <CardContent className="flex items-center gap-4 pt-6">
        <div className="p-2 bg-amber-100 rounded-lg">
          <Icon className="h-6 w-6 text-amber-600" />
        </div>
        <div>
          <p className="text-sm text-slate-500 font-medium">{label}</p>
          <p className="text-3xl font-bold text-slate-900">{value}</p>
        </div>
      </CardContent>
    </Card>
  )

  if (href) {
    return <Link href={href}>{content}</Link>
  }

  return content
}
