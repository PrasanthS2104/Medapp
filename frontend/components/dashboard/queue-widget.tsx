'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Clock, AlertCircle, ChevronRight, Activity, Timer } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'emergency': return 'bg-rose-500/10 text-rose-400 border-rose-500/20'
    case 'urgent': return 'bg-amber-500/10 text-amber-400 border-amber-500/20'
    default: return 'bg-sky-500/10 text-sky-400 border-sky-500/20'
  }
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'in-progress': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
    case 'waiting': return 'bg-amber-500/10 text-amber-400 border-amber-500/20'
    default: return 'bg-muted/30 text-muted-foreground border-transparent'
  }
}

export function QueueWidget() {
  const [queue, setQueue] = useState<any[]>([])

  useEffect(() => {
    fetchQueue()
    const interval = setInterval(fetchQueue, 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchQueue = async () => {
    try {
      const res = await fetch("/api/queue/", { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        setQueue(data)
      }
    } catch (e) {
      console.error(e)
    }
  }

  const activeQueue = queue.filter(q => q.status !== 'completed' && q.status !== 'no-show').slice(0, 8)

  return (
    <Card className="border-0 shadow-xl bg-card/60 backdrop-blur-md overflow-hidden relative group">
      <CardHeader className="pb-4 border-b border-white/5 bg-white/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 shadow-inner">
              <Activity className="h-4 w-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg font-bold tracking-tight">Live Patient Queue</CardTitle>
              <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-0.5">Real-time tracking active</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" asChild className="hover:bg-white/5 rounded-xl text-primary font-bold">
            <Link href="/dashboard/queue">
              View All <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="pt-6 relative z-10">
        <ScrollArea className="h-[380px] pr-4">
          <div className="space-y-4">
            {activeQueue.length === 0 && (
               <div className="flex flex-col items-center justify-center py-12 opacity-50">
                   <Activity className="h-8 w-8 mb-4 border rounded-full p-1.5 border-dashed border-white/50" />
                   <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Queue is Empty</p>
               </div>
            )}
            {activeQueue.map((entry, index) => (
              <div
                key={entry.id}
                className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 transition-all duration-300 group/item"
              >
                <div className="relative flex-shrink-0">
                  <Avatar className="h-11 w-11 border-2 border-background shadow-lg">
                    <AvatarFallback className="bg-muted text-foreground text-xs font-bold ring-1 ring-white/10">
                      {entry.patient_name ? entry.patient_name.slice(0, 2).toUpperCase() : 'XX'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-card border-2 border-background flex items-center justify-center text-[10px] font-bold text-primary shadow-sm">
                    {index + 1}
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-bold text-sm tracking-tight truncate">{entry.patient_name}</p>
                    <Badge variant="outline" className={`text-[8px] px-1.5 font-black uppercase tracking-tighter ${getPriorityColor(entry.priority)}`}>
                      {entry.priority}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground font-medium">
                    <span className="flex items-center gap-1">
                      <Timer className="h-3 w-3 opacity-60" />
                      ID: {entry.patient_id_str || 'SEC-UNKWN'}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-muted-foreground/30" />
                    <span className="font-bold uppercase tracking-widest">{entry.department || 'GENERAL'}</span>
                  </div>
                </div>

                <div className="text-right flex flex-col items-end gap-2">
                   <div className={`h-1.5 w-1.5 rounded-full ${entry.status === 'in-progress' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)] animate-pulse' : 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]'}`} />
                   <Badge variant="outline" className={`text-[9px] font-bold uppercase tracking-widest border ${getStatusColor(entry.status)}`}>
                    {entry.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>

      {/* Subtle border bottom glow */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
    </Card>
  )
}
