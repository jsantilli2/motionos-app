'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Timer, BookOpen, TrendingUp, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Toaster } from '@/components/ui/sonner'

const NAV_ITEMS = [
  { href: '/today', label: 'Today', icon: Home },
  { href: '/timer', label: 'Timer', icon: Timer },
  { href: '/log', label: 'Log', icon: BookOpen },
  { href: '/trends', label: 'Trends', icon: TrendingUp },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background">
      <main className="flex-1 overflow-y-auto pb-20 md:pb-4">
        <div className="mx-auto max-w-lg px-4 py-4 md:max-w-2xl">
          {children}
        </div>
      </main>

      {/* Bottom Navigation - Mobile */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:hidden">
        <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || pathname.startsWith(href + '/')
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] rounded-lg transition-colors',
                  isActive
                    ? 'text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon className="h-5 w-5" strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{label}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Sidebar Navigation - Desktop */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-56 border-r bg-background flex-col p-4 gap-1">
        <div className="px-3 py-4 mb-4">
          <h1 className="text-lg font-semibold tracking-tight">MotionOS</h1>
          <p className="text-xs text-muted-foreground">Daily operating system</p>
        </div>
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                isActive
                  ? 'bg-secondary text-foreground font-medium'
                  : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Desktop content offset */}
      <style jsx global>{`
        @media (min-width: 768px) {
          main {
            margin-left: 14rem;
          }
        }
      `}</style>

      <Toaster position="top-center" />
    </div>
  )
}
