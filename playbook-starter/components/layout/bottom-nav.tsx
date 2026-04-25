'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/teams', label: 'Teams', icon: Users },
]

interface BottomNavProps {
  className?: string
}

export function BottomNav({ className }: BottomNavProps) {
  const pathname = usePathname()

  return (
    <nav
      className={cn(
        'fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex z-50',
        className
      )}
    >
      {navItems.map((item) => {
        const isActive =
          item.href === '/dashboard'
            ? pathname === '/dashboard'
            : pathname.startsWith(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex-1 flex flex-col items-center justify-center min-h-[56px] gap-1 text-xs font-medium transition-colors',
              isActive ? 'text-slate-900' : 'text-slate-500 hover:text-slate-700'
            )}
          >
            <item.icon className={cn('h-5 w-5', isActive && 'text-amber-500')} />
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
