'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Stethoscope, 
  Building2, 
  Activity,
  BarChart3,
  Settings,
  QrCode,
  Heart,
  Bell,
  Menu,
  X,
  ChevronRight,
  Brain,
  LogOut
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Patient Portal', href: '/dashboard/patients', icon: Users },
  { name: 'Smart Card', href: '/dashboard/smart-card', icon: QrCode },
  { name: 'Vital Signs', href: '/dashboard/vitals', icon: Heart },
  { name: 'Appointments', href: '/dashboard/appointments', icon: Calendar },
  { name: 'Clinician View', href: '/dashboard/clinician', icon: Stethoscope },
  { name: 'Departments', href: '/dashboard/departments', icon: Building2 },
  { name: 'Queue Management', href: '/dashboard/queue', icon: Activity },
  { name: 'Resource Monitor', href: '/dashboard/resources', icon: BarChart3 },
  { name: 'AI Predictions', href: '/dashboard/ai-insights', icon: Brain },
]

export function Sidebar() {
  const router = useRouter()
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const handleLogout = async () => {
    try {
      await fetch('/api/logout/', { method: 'POST' })
      router.push('/login')
    } catch (err) {
      console.error('Logout failed:', err)
      // Fallback redirect
      router.push('/login')
    }
  }

  return (
    <>
      {/* Mobile menu button */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 lg:hidden"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
      >
        {isMobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 z-40 h-screen bg-[#0f172a] text-sidebar-foreground transition-all duration-300 border-r border-white/5 shadow-2xl',
          isCollapsed ? 'w-20' : 'w-72',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className={cn(
            'flex items-center gap-3 px-6 py-8',
            isCollapsed && 'justify-center px-4'
          )}>
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#0ea5e9] shadow-lg shadow-[#0ea5e9]/20">
              <Activity className="h-6 w-6 text-white" />
            </div>
            {!isCollapsed && (
              <div>
                <h1 className="text-lg font-black tracking-tight text-white">MedFlow Pro</h1>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Healthcare System</p>
              </div>
            )}
          </div>

          {/* Navigation */}
          <ScrollArea className="flex-1 px-3">
            <nav className="space-y-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setIsMobileOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 group relative truncate',
                      isActive 
                        ? 'bg-primary text-white shadow-lg shadow-primary/20' 
                        : 'text-slate-400 hover:text-white hover:bg-white/5',
                      isCollapsed && 'justify-center px-3'
                    )}
                  >
                    <item.icon className={cn('h-5 w-5 flex-shrink-0 transition-colors', isActive ? 'text-white' : 'group-hover:text-white')} />
                    {!isCollapsed && (
                      <span className="flex-1 font-bold text-sm tracking-tight">{item.name}</span>
                    )}
                    {!isCollapsed && isActive && (
                        <div className="h-5 w-1 bg-white absolute right-0 rounded-l-full" />
                    )}
                  </Link>
                )
              })}
            </nav>
          </ScrollArea>

          {/* Bottom section */}
          <div className="p-4 border-t border-sidebar-border">
            <Link
              href="/dashboard/settings"
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                isCollapsed && 'justify-center px-3'
              )}
            >
              <Settings className="h-5 w-5" />
              {!isCollapsed && <span className="font-medium">Settings</span>}
            </Link>

            {/* Collapse button - desktop only */}
            <Button
              variant="ghost"
              size="sm"
              className="hidden lg:flex w-full mt-2 justify-center text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent"
              onClick={() => setIsCollapsed(!isCollapsed)}
            >
              <ChevronRight className={cn('h-4 w-4 transition-transform', isCollapsed ? '' : 'rotate-180')} />
              {!isCollapsed && <span className="ml-2">Collapse</span>}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="w-full mt-2 justify-center text-red-400 hover:text-red-300 hover:bg-red-950/30"
              onClick={handleLogout}
            >
              <LogOut className="h-4 w-4" />
              {!isCollapsed && <span className="ml-2">Logout</span>}
            </Button>
          </div>
        </div>
      </aside>
    </>
  )
}
