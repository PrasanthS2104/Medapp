'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Building2, Users, Clock, Bed, ChevronRight, Loader2, TrendingUp } from 'lucide-react'
import { useApi } from '@/hooks/use-api'
import Link from 'next/link'

const API_BASE = '/api'

async function getDepartments() {
  const res = await fetch(`${API_BASE}/departments/`, { cache: 'no-store' })
  if (!res.ok) throw { message: 'Failed to load departments', status: res.status }
  return res.json()
}

import { useEffect } from 'react'

export function DepartmentOverview() {
  const { data: departments, loading, error, refetch } = useApi(getDepartments)

  useEffect(() => {
    const interval = setInterval(refetch, 5000)
    return () => clearInterval(interval)
  }, [refetch])

  return (
    <Card className="border-0 shadow-xl bg-card/60 backdrop-blur-md overflow-hidden">
      <CardHeader className="pb-4 border-b border-white/5 bg-white/5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 shadow-inner">
              <Building2 className="h-4 w-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg font-bold tracking-tight">Department Status</CardTitle>
              <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-0.5">Live Occupancy Feed</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" asChild className="hover:bg-white/5 rounded-xl text-primary font-bold">
            <Link href="/dashboard/departments">
              View All <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="pt-6">
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary opacity-50" />
          </div>
        )}
        {error && <p className="text-sm text-destructive py-4 text-center font-bold bg-destructive/10 rounded-xl">{error}</p>}
        
        {departments && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {departments.slice(0, 4).map((dept: any) => {
              const occupancyPercent = Math.round((dept.occupiedBeds / dept.totalBeds) * 100) || 0
              const isOverloaded = occupancyPercent > 85

              return (
                <div key={dept.id} className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all group/dept">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-bold text-sm text-foreground group-hover/dept:text-primary transition-colors underline-offset-4 group-hover/dept:underline decoration-primary/30">{dept.name}</h4>
                      <p className="text-[10px] text-muted-foreground font-medium flex items-center gap-1.5 mt-0.5">
                         <Users className="h-3 w-3" /> {dept.doctors} Doctors Active
                      </p>
                    </div>
                    <div className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                      isOverloaded ? 'bg-rose-500/10 text-rose-400 border-rose-500/20 animate-pulse' : 
                      'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      {occupancyPercent}% Cap
                    </div>
                  </div>

                  <div className="space-y-3">
                     <div className="flex justify-between items-end">
                        <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest">Efficiency Load</span>
                        <span className="text-[10px] font-mono font-bold text-foreground">{dept.occupiedBeds} / {dept.totalBeds} BEDS</span>
                     </div>
                     <Progress 
                        value={occupancyPercent} 
                        className={`h-1.5 ${isOverloaded ? 'bg-rose-500/10' : 'bg-primary/10'}`} 
                     />
                  </div>

                  <div className="flex items-center justify-between mt-5 pt-4 border-t border-white/5 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                       <Clock className="h-3 w-3 opacity-60" />
                       <span className={dept.averageWaitTime > 30 ? 'text-rose-400' : ''}>{dept.averageWaitTime} Min Wait</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-success">
                       <TrendingUp className="h-3 w-3" />
                       <span>Live Sync</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}