'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Activity,
  Building2,
  Bed as BedIcon,
  AlertTriangle,
  RefreshCw,
  Zap,
  ShieldAlert,
  Server,
  Baby,
  UserRound,
  Heart,
  Home,
  Microscope,
  Users,
} from 'lucide-react'


export default function ResourcesPage() {
  const [departments, setDepartments] = useState<any[]>([])
  const [beds, setBeds] = useState<any[]>([])
  const [equipment, setEquipment] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const [syncing, setSyncing] = useState(false)

  const fetchAll = useCallback(async () => {
    setSyncing(true)
    try {
      const [deptRes, bedRes, equipRes] = await Promise.all([
        fetch(`/api/departments/`),
        fetch(`/api/beds/`),
        fetch(`/api/equipment/`),
      ])

      if (deptRes.ok) setDepartments(await deptRes.json())
      if (bedRes.ok) setBeds(await bedRes.json())
      if (equipRes.ok) setEquipment(await equipRes.json())
      
      setLastUpdated(new Date())
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
      setSyncing(false)
    }
  }, [])

  useEffect(() => {
    fetchAll()
    const poll = setInterval(fetchAll, 5000)
    return () => clearInterval(poll)
  }, [fetchAll])

  // ── Helpers ────────────────────────────────────────────────────────────────
  const getBedIcon = (type: string) => {
    switch (type) {
      case 'icu': return <Heart className="h-4 w-4 text-rose-500" />
      case 'pediatric': return <Baby className="h-4 w-4 text-orange-500" />
      case 'maternity': return <UserRound className="h-4 w-4 text-pink-500" />
      case 'private': return <Home className="h-4 w-4 text-purple-500" />
      default: return <BedIcon className="h-4 w-4 text-sky-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
      case 'occupied':
      case 'busy': return 'bg-amber-500/10 text-amber-500 border-amber-500/20'
      case 'maintenance': return 'bg-slate-800 text-slate-500 border-white/5'
      default: return 'bg-slate-800 text-slate-500'
    }
  }

  const getEquipmentIcon = (type: string) => {
    switch (type) {
        case 'x-ray': return <Microscope className="h-4 w-4" />
        case 'mri': return <Server className="h-4 w-4" />
        default: return <Zap className="h-4 w-4" />
    }
  }

  // ── Metrics ────────────────────────────────────────────────────────────────
  const stats = {
    totalBeds: beds.length,
    availableBeds: beds.filter(b => b.status === 'available').length,
    icuBeds: beds.filter(b => b.bed_type === 'icu').length,
    icuAvailable: beds.filter(b => b.bed_type === 'icu' && b.status === 'available').length,
    totalEquip: equipment.length,
    busyEquip: equipment.filter(e => e.status === 'busy').length,
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="flex flex-col items-center gap-2">
        <RefreshCw className="h-8 w-8 animate-spin text-sky-500" />
        <p className="text-sm font-medium text-slate-500 tracking-widest uppercase italic">Syncing Infrastructure Feed...</p>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-2xl border border-border bg-card">
        <div className="flex items-center gap-4">
            <div className="p-3 bg-primary/10 rounded-xl">
                <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">Resource Monitor</h1>
                <p className="text-muted-foreground text-xs font-medium uppercase tracking-widest">Real-time occupancy of Hospital Infrastructure</p>
            </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-3 text-right">
            <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest">Last Sync</p>
            <p className="text-sm font-mono text-foreground font-bold">
              {lastUpdated ? lastUpdated.toLocaleTimeString() : '--:--:--'}
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-primary/5 border border-primary/10">
            <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
            <span className="text-[10px] font-bold text-success uppercase tracking-widest">Live Feed</span>
          </div>
          <Button variant="ghost" size="icon" onClick={fetchAll} className={`h-11 w-11 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-xl transition-all ${syncing ? 'animate-spin' : ''}`}>
            <RefreshCw className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* ── KPI Grid ───────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
            { label: 'Available Beds', val: stats.availableBeds, total: stats.totalBeds, icon: BedIcon, color: 'text-sky-400', bg: 'bg-sky-500/10', bar: 'bg-sky-500' },
            { label: 'ICU Capacity', val: stats.icuAvailable, total: stats.icuBeds, icon: Heart, color: 'text-rose-400', bg: 'bg-rose-500/10', bar: 'bg-rose-500' },
            { label: 'Ready Equipment', val: stats.totalEquip - stats.busyEquip, total: stats.totalEquip, icon: Zap, color: 'text-amber-400', bg: 'bg-amber-500/10', bar: 'bg-amber-500' },
            { label: 'Active Depts', val: departments.length, total: null, icon: Activity, color: 'text-emerald-400', bg: 'bg-emerald-500/10', bar: 'bg-emerald-500' },
        ].map((s, i) => (
            <Card key={i} className="border-0 shadow-sm bg-card hover:bg-accent/5 transition-colors overflow-hidden relative group">
                <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-6">
                        <div className={`p-3 rounded-xl ${s.bg} ${s.color} border border-border`}>
                            <s.icon className="h-5 w-5" />
                        </div>
                        <div className="text-right">
                            <p className="text-3xl font-bold text-foreground tracking-tight">
                                {s.val}{s.total !== null && <span className="text-[10px] text-muted-foreground font-normal tracking-normal ml-1">/{s.total}</span>}
                            </p>
                            <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">{s.label}</p>
                        </div>
                    </div>
                    {s.total !== null && (
                        <div className="h-1 w-full bg-muted/30 rounded-full overflow-hidden">
                            <div 
                                className={`h-full ${s.bar} shadow-sm transition-all duration-1000 ease-in-out`} 
                                style={{ width: `${(s.val/s.total)*100}%` }}
                            />
                        </div>
                    )}
                </CardContent>
            </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* ── BEDS BY TYPE & DEPT ────────────────────────────────────────── */}
        <Card className="xl:col-span-2 border-0 shadow-sm overflow-hidden flex flex-col rounded-2xl bg-card">
          <CardHeader className="p-6 border-b border-border flex flex-row items-center justify-between">
            <CardTitle className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
              <BedIcon className="h-4 w-4 text-primary" />
              Live Infrastructure Occupancy
            </CardTitle>
            <div className="flex gap-2">
               <Badge className="bg-success/10 text-success border-success/20 font-bold px-3 py-1 text-[9px] tracking-widest uppercase">{stats.availableBeds} Ready</Badge>
               <Badge className="bg-warning/10 text-warning border-warning/20 font-bold px-3 py-1 text-[9px] tracking-widest uppercase">{beds.filter(b=>b.status==='occupied').length} Busy</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-white/5">
              {['icu', 'general', 'pediatric', 'maternity', 'private'].map(type => {
                const typeBeds = beds.filter(b => b.bed_type === type);
                if (typeBeds.length === 0 && type !== 'icu') return null;

                return (
                  <div key={type} className="p-6 flex flex-col md:flex-row gap-8 hover:bg-muted/10 transition-all border-b border-border last:border-b-0">
                    <div className="md:w-56 flex-shrink-0">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-muted/30 rounded-lg">
                                {getBedIcon(type)}
                            </div>
                            <span className="font-bold text-sm uppercase tracking-tight text-foreground">{type} Wards</span>
                        </div>
                        <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest">{typeBeds.length} Synchronized Units</p>
                        <div className="mt-8">
                            <div className="flex justify-between items-center mb-2">
                                <p className="text-[9px] font-bold uppercase text-muted-foreground tracking-widest">Utilization</p>
                                <span className="text-[9px] font-mono text-muted-foreground">{Math.round((typeBeds.filter(b=>b.status==='occupied').length / (typeBeds.length || 1)) * 100)}%</span>
                            </div>
                            <Progress value={(typeBeds.filter(b=>b.status==='occupied').length / (typeBeds.length || 1)) * 100} className="h-1 bg-muted/30" />
                        </div>
                    </div>

                    <div className="flex-1 grid grid-cols-5 sm:grid-cols-10 lg:grid-cols-12 gap-3">
                      {typeBeds.map(bed => (
                        <div 
                          key={bed.id}
                          title={`${bed.bed_number} - ${bed.department_name || 'No Dept'}`}
                          className={`aspect-square rounded-lg border flex flex-col items-center justify-center transition-all group relative duration-300 ${
                            bed.status === 'occupied' 
                              ? 'bg-warning text-warning-foreground border-warning/20 shadow-sm scale-[0.95]' 
                              : bed.status === 'maintenance'
                              ? 'bg-muted border-border grayscale opacity-50'
                              : 'bg-muted/10 border-border hover:border-primary/50 hover:bg-primary/5 hover:scale-110 cursor-help'
                          }`}
                        >
                          <span className={`text-[10px] font-bold font-mono tracking-tighter ${bed.status === 'occupied' ? 'text-warning-foreground' : 'text-muted-foreground'}`}>
                            {bed.bed_number.split('-').pop()}
                          </span>
                          {bed.status === 'occupied' && (
                              <div className="absolute -top-1.5 -right-1.5 h-4 w-4 rounded-full bg-white flex items-center justify-center border-2 border-amber-600 shadow-lg animate-in zoom-in-50">
                                  <Users className="h-2 w-2 text-amber-600" />
                              </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>

        {/* ── EQUIPMENT STATUS ────────────────────────────────────────── */}
        <div className="flex flex-col gap-6">
            <Card className="border-0 shadow-sm flex flex-col rounded-2xl overflow-hidden bg-card">
                <CardHeader className="p-6 border-b border-border">
                    <CardTitle className="text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 text-muted-foreground">
                    <Zap className="h-4 w-4 text-warning" />
                    Diagnostics Flow
                    </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                    {equipment.length === 0 ? (
                        <div className="py-20 text-center text-slate-600 text-[10px] uppercase font-black tracking-[0.4em] bg-black/10 rounded-3xl border border-dashed border-white/5 italic">Awaiting Device Sync...</div>
                    ) : (
                        equipment.map(item => (
                            <div key={item.id} className="p-4 rounded-xl border border-border bg-muted/10 flex items-center gap-4 group transition-all hover:bg-muted/20">
                                <div className={`p-4 rounded-xl border shadow-sm ${getStatusColor(item.status)}`}>
                                    {getEquipmentIcon(item.equipment_type)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-bold text-sm text-foreground truncate tracking-tight">{item.name}</p>
                                    <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest mt-1">
                                        {item.department_name} • {item.equipment_type_display}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <Badge className={`${item.status === 'available' ? 'bg-success/10 text-success border-success/20' : 'bg-warning/10 text-warning border-warning/20'} font-bold text-[8px] border-0 uppercase px-2`}>
                                        {item.status}
                                    </Badge>
                                    {item.current_patient_name && (
                                        <div className="flex items-center gap-1 justify-end mt-2">
                                            <div className="h-1 w-1 rounded-full bg-slate-500 animate-pulse" />
                                            <p className="text-[9px] font-black text-slate-500 truncate max-w-[80px] italic tracking-tighter uppercase">{item.current_patient_name}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </CardContent>
            </Card>

            <Card className="border-0 shadow-sm bg-primary text-primary-foreground overflow-hidden relative group rounded-2xl">
                <div className="absolute top-0 right-0 p-10 opacity-10 group-hover:rotate-12 transition-transform duration-700">
                    <ShieldAlert className="h-32 w-32" />
                </div>
                <CardContent className="p-10 relative">
                    <h3 className="text-[10px] font-bold uppercase tracking-widest mb-4 opacity-70">Broadcast Directive</h3>
                    <p className="text-lg font-bold leading-tight mb-8 tracking-tight italic">
                        Infrastructure status is synchronized across all clinician terminals.
                    </p>
                    <div className="flex gap-3">
                        <Button className="flex-1 bg-white text-primary hover:bg-white/90 font-bold transition-all text-[10px] tracking-widest h-12 uppercase rounded-xl">
                            Protocol Logs
                        </Button>
                        <Button variant="outline" size="icon" className="h-12 w-12 bg-white/10 border-white/20 text-white rounded-xl hover:bg-white/20 transition-all">
                            <RefreshCw className="h-5 w-5" />
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>

      {/* ── BOTTLENECK ALERTS ────────────────────────────────────────── */}
      {beds.filter(b=>b.bed_type === 'icu' && b.status === 'occupied').length > 5 && (
        <Card className="border-0 shadow-sm bg-destructive/10 text-destructive rounded-2xl overflow-hidden mt-6">
            <CardContent className="p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                    <div className="p-4 bg-destructive rounded-xl">
                        <AlertTriangle className="h-8 w-8 text-white animate-pulse" />
                    </div>
                    <div>
                        <p className="text-2xl font-bold tracking-tight text-destructive">Critical Saturation</p>
                        <p className="text-[10px] font-bold uppercase opacity-70 tracking-widest">
                            Only {beds.filter(b=>b.bed_type==='icu' && b.status==='available').length} units remaining. Initiating emergency triage protocol.
                        </p>
                    </div>
                </div>
                <Button className="w-full md:w-auto bg-destructive hover:bg-destructive/90 text-white font-bold px-12 py-6 rounded-xl text-[11px] tracking-widest uppercase">
                    Broadcast System Alert
                </Button>
            </CardContent>
        </Card>
      )}
    </div>
  )
}
