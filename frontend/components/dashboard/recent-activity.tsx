'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Activity, 
  UserPlus, 
  Stethoscope, 
  FileText, 
  AlertCircle,
  CheckCircle,
  Clock,
  Pill
} from 'lucide-react'

import { useEffect, useState } from 'react'

export function RecentActivity() {
  const [activities, setActivities] = useState<any[]>([])

  useEffect(() => {
    fetchActivity()
    const interval = setInterval(fetchActivity, 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchActivity = async () => {
    try {
      const res = await fetch("/api/queue/", { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        
        // Pick the top 6 most recent/highest position items as 'activity'
        const recent = [...data].reverse().slice(0, 8).map((q: any, i: number) => {
          let icon = UserPlus
          let color = 'bg-primary/10 text-primary border-primary/20'
          let msg = `${q.patient_name} checked in at ${q.department}`
          
          if (q.status === 'in-progress') {
            icon = Stethoscope
            color = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
            msg = `Consultation started for ${q.patient_name}`
          } else if (q.status === 'called') {
            icon = AlertCircle
            color = 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
            msg = `${q.patient_name} has been called`
          } else if (q.status === 'completed') {
            icon = CheckCircle
            color = 'bg-sky-500/10 text-sky-400 border-sky-500/20'
            msg = `${q.patient_name} visit completed`
          }

          if (q.priority === 'emergency' && q.status === 'waiting') {
             icon = AlertCircle
             color = 'bg-rose-500/10 text-rose-400 border-rose-500/20'
             msg = `EMERGENCY: ${q.patient_name} requires immediate attention`
          }

          return {
            id: q.id,
            type: q.status,
            icon,
            message: msg,
            time: 'LIVE UPDATE',
            color,
            priority: q.priority
          }
        })
        setActivities(recent)
      }
    } catch (e) {
      console.error(e)
    }
  }

  return (
    <Card className="border-0 shadow-xl bg-card/60 backdrop-blur-md overflow-hidden relative">
      <CardHeader className="pb-4 border-b border-white/5 bg-white/5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 shadow-inner">
            <Activity className="h-4 w-4 text-emerald-400" />
          </div>
          <div>
            <CardTitle className="text-lg font-bold tracking-tight">Recent Activity</CardTitle>
            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-0.5">Live event stream</p>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-8 relative z-10">
        <ScrollArea className="h-[380px] pr-4">
          <div className="relative">
            {/* Timeline line with gradient */}
            <div className="absolute left-[19px] top-0 bottom-0 w-[2px] bg-gradient-to-b from-primary/50 via-border to-transparent" />
            
            <div className="space-y-8">
              {activities.map((activity) => (
                <div key={activity.id} className="relative flex items-start gap-5 pl-2 group/activity">
                  <div className={`relative z-10 p-2.5 rounded-xl border ${activity.color} shadow-lg transition-transform group-hover/activity:scale-110`}>
                    <activity.icon className="h-4 w-4" />
                    {/* Pulsing overlay for priority items */}
                    {activity.priority === 'emergency' && (
                       <div className="absolute inset-0 rounded-xl bg-rose-500 animate-ping opacity-20" />
                    )}
                  </div>
                  
                  <div className="flex-1 pt-1.5 min-w-0">
                    <p className="text-sm font-medium text-foreground leading-tight group-hover/activity:text-primary transition-colors">
                      {activity.message}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                       <Clock className="h-3 w-3 text-muted-foreground" />
                       <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{activity.time}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ScrollArea>
      </CardContent>

      {/* Shimmer overlay */}
      <div className="absolute inset-0 shimmer opacity-[0.03] pointer-events-none" />
    </Card>
  )
}
