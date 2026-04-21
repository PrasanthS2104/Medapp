'use client'

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Building2,
  Users,
  Bed,
  Clock,
  Stethoscope,
  Activity,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  ChevronRight,
  Settings,
  CircleDot
} from 'lucide-react'

export default function DepartmentsPage() {

  const [departments, setDepartments] = useState<any[]>([])
  const [doctors, setDoctors] = useState<any[]>([])

  const [exploreDept, setExploreDept] = useState<string | null>(null)
  const [explorePatients, setExplorePatients] = useState<any[]>([])
  const [exploreVitals, setExploreVitals] = useState<any[]>([])
  const [selectedPatient, setSelectedPatient] = useState<any>(null)

  const handleExplore = async (deptName: string) => {
    setExploreDept(deptName)
    setSelectedPatient(null)
    setExploreVitals([])
    try {
      const res = await fetch("/api/appointments/")
      const data = await res.json()
      const deptPatients = data.filter((a: any) => a.department === deptName && a.status !== "completed" && a.status !== "cancelled")
      setExplorePatients(deptPatients)
    } catch (err) {
      console.log(err)
    }
  }

  const handleSelectPatient = async (patient: any) => {
    setSelectedPatient(patient)
    try {
      const res = await fetch(`/api/vitals/?patient_id=${patient.patient_id}`)
      const data = await res.json()
      setExploreVitals(data)
    } catch (err) {
      console.log(err)
    }
  }

  useEffect(() => {
    fetchDepartments()
    fetchDoctors()
    const interval = setInterval(() => {
      fetchDepartments()
      fetchDoctors()
    }, 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchDepartments = async () => {
    try {
      const res = await fetch("/api/departments/")
      const data = await res.json()
      setDepartments(data)
    } catch (err) {
      console.log(err)
    }
  }

  const fetchDoctors = async () => {
    try {
      const res = await fetch("/api/doctors/")
      const data = await res.json()
      setDoctors(data)
    } catch (err) {
      console.log(err)
    }
  }

  const totalStats = {
    departments: departments.length,
    totalBeds: departments.reduce((acc, d) => acc + d.totalBeds, 0),
    occupiedBeds: departments.reduce((acc, d) => acc + d.occupiedBeds, 0),
    totalDoctors: departments.reduce((acc, d) => acc + d.doctors, 0),
    totalTodayPatients: departments.reduce((acc, d) => acc + d.todayPatients, 0),
    totalWaiting: departments.reduce((acc, d) => acc + d.waitingPatients, 0)
  }

  const overallOccupancy =
    totalStats.totalBeds > 0
      ? Math.round((totalStats.occupiedBeds / totalStats.totalBeds) * 100)
      : 0

  return (
    <div className="space-y-8 page-fade-in pb-10">

      {/* HEADER */}
      <div className="flex justify-between items-end flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
             <div className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                <Building2 className="h-4 w-4 text-indigo-400" />
             </div>
             <span className="text-[10px] uppercase font-black tracking-widest text-indigo-400">Inventory Sync</span>
          </div>
          <h1 className="text-3xl font-black tracking-tighter uppercase italic">Hospital Distribution</h1>
          <p className="text-xs text-muted-foreground font-medium">Real-time resource allocation and department load balancing.</p>
        </div>

        <Button variant="outline" className="rounded-xl border-white/10 bg-white/5 hover:bg-white/10 font-bold uppercase tracking-widest text-[10px]">
          <Settings className="h-4 w-4 mr-2" />
          System Config
        </Button>
      </div>

      {/* STATS STRIP */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Stat title="Sectors" value={totalStats.departments} icon={<Building2 className="text-primary" />} />
        <Stat title="Total Beds" value={`${totalStats.occupiedBeds}/${totalStats.totalBeds}`} icon={<Bed className="text-emerald-400" />} />
        <Stat title="Efficiency" value={`${overallOccupancy}%`} icon={<Activity className="text-sky-400" />} />
        <Stat title="Staffing" value={totalStats.totalDoctors} icon={<Stethoscope className="text-indigo-400" />} />
        <Stat title="Active Appts" value={totalStats.totalTodayPatients} icon={<Activity className="text-rose-400" />} />
        <Stat title="Waiting List" value={totalStats.totalWaiting} icon={<Clock className="text-amber-400" />} />
      </div>

      {/* DEPARTMENTS GRID */}
      <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground mt-12 mb-4 px-1">Department Registry</h3>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept) => {
          const maxWaiting = 30;
          const waitPercent = Math.min(Math.round((dept.waitingPatients / maxWaiting) * 100), 100)
          
          let statusColor = "text-emerald-400";
          let alertIndicator = null;
          if (waitPercent > 60) statusColor = "text-amber-400";
          if (waitPercent > 85) {
            statusColor = "text-rose-400";
            alertIndicator = <div className="h-2 w-2 rounded-full bg-rose-500 animate-ping absolute -top-1 -right-1" />;
          }

          return (
            <Card key={dept.id} className="border-0 shadow-xl bg-card/60 backdrop-blur-md overflow-hidden group transition-all hover:scale-[1.02]">
              <CardHeader className="pb-4 bg-white/5 border-b border-white/5">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg font-black tracking-tight uppercase group-hover:text-primary transition-colors">
                      {dept.name}
                    </CardTitle>
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest mt-0.5">Head: {dept.head}</p>
                  </div>
                  <div className="relative">
                    <Badge variant="outline" className={`text-[9px] font-black uppercase tracking-widest bg-white/5 ${statusColor} border-white/10`}>
                      {waitPercent}% Capacity
                    </Badge>
                    {alertIndicator}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-6 pt-6 relative">
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-widest">
                    <span className="text-muted-foreground">Queue Density</span>
                    <span className="text-foreground">{dept.waitingPatients} Active</span>
                  </div>
                  <Progress value={waitPercent} className={`h-1.5 ${waitPercent > 85 ? 'bg-rose-500/10' : 'bg-primary/10'}`} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Box label="Doctors" value={dept.doctors} icon={<Stethoscope className="h-3 w-3 text-indigo-400" />} />
                  <Box label="Daily Flow" value={dept.todayPatients} icon={<Activity className="h-3 w-3 text-rose-400" />} />
                </div>

                <div className="flex justify-between items-center p-3 bg-white/5 border border-white/5 rounded-2xl backdrop-blur-sm">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Est. Latency:</span>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-mono font-black ${dept.averageWaitTime > 30 ? 'text-rose-400' : 'text-emerald-400'}`}>{dept.averageWaitTime}ms</span>
                    {dept.averageWaitTime > 25 ? <TrendingUp className="h-3 w-3 text-rose-500" /> : <TrendingDown className="h-3 w-3 text-emerald-500" />}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                   <div className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[9px] font-black uppercase tracking-[0.2em] text-emerald-400">Live Stream</span>
                   </div>
                  <Button size="sm" variant="ghost" className="text-primary hover:text-primary/80 font-black uppercase tracking-widest text-[10px] group/btn" onClick={() => handleExplore(dept.name)}>
                    Explore <ChevronRight className="h-4 w-4 ml-1 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </div>
                
                {/* Visual texture */}
                <div className="absolute inset-0 shimmer opacity-[0.02] pointer-events-none" />
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* DOCTORS DIRECTORY */}
      <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground mt-16 mb-4 px-1">Specialist Registry</h3>
      <Card className="border-0 shadow-xl bg-card/60 backdrop-blur-md overflow-hidden">
        <CardContent className="pt-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doc) => (
              <div key={doc.id} className="p-5 rounded-3xl bg-white/5 border border-white/5 flex gap-4 group/doc hover:border-primary/30 transition-all">
                <div className="relative">
                   <Avatar className="h-12 w-12 border-2 border-background shadow-lg group-hover/doc:scale-105 transition-transform">
                     <AvatarFallback className="bg-muted text-foreground font-black text-xs uppercase">
                       {doc.name.split(' ').map((n: any) => n[0]).join('')}
                     </AvatarFallback>
                   </Avatar>
                   <div className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-card border-2 border-background flex items-center justify-center">
                      <div className={`h-1.5 w-1.5 rounded-full ${doc.status === 'available' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                   </div>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-black text-sm tracking-tight truncate uppercase italic">{doc.name}</p>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">{doc.specialization}</p>

                  <div className="flex items-center gap-3 mt-3">
                     <Badge variant="outline" className="text-[8px] font-black uppercase tracking-tighter bg-white/5 border-white/10">{doc.status}</Badge>
                     <p className="text-[10px] font-mono font-bold text-muted-foreground italic">
                       {doc.currentPatients}/{doc.maxPatients} LOAD
                     </p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-[10px] font-black text-amber-400 flex items-center gap-1 group-hover/doc:animate-bounce">
                     <TrendingUp className="h-3 w-3" /> {doc.rating}
                  </div>
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1 opacity-50">{doc.experience}YR EX</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* EXPLORE DIALOG */}
      <Dialog open={!!exploreDept} onOpenChange={(open) => !open && setExploreDept(null)}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto bg-card/90 backdrop-blur-2xl border-white/10 rounded-[30px] p-8">
          <DialogHeader>
             <div className="flex items-center gap-2 mb-2">
                <div className="h-1 w-6 bg-primary rounded-full" />
                <span className="text-[10px] uppercase font-black tracking-widest text-primary">Department Protocol Check</span>
             </div>
            <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">{exploreDept} Analysis</DialogTitle>
          </DialogHeader>
          
          <div className="grid md:grid-cols-3 gap-8 mt-8">
            {/* List of Patients */}
            <div className="col-span-1 border border-white/10 rounded-3xl p-4 max-h-[60vh] overflow-y-auto space-y-3 bg-white/5">
              <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground px-2 mb-2">Subject Queue</p>
              {explorePatients.length === 0 ? (
                <div className="py-20 text-center">
                   <Activity className="h-8 w-8 text-white/10 mx-auto animate-pulse" />
                   <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-4">No Active Subjects</p>
                </div>
              ) : (
                explorePatients.map(p => (
                  <div 
                    key={p.id} 
                    onClick={() => handleSelectPatient(p)}
                    className={`p-4 border rounded-[20px] cursor-pointer transition-all ${selectedPatient?.id === p.id ? 'bg-primary border-primary shadow-lg shadow-primary/20 scale-[1.02]' : 'bg-white/5 border-white/5 hover:border-white/10'}`}
                  >
                    <p className={`font-black text-sm uppercase tracking-tight ${selectedPatient?.id === p.id ? 'text-white' : 'text-foreground'}`}>{p.patient_name}</p>
                    <p className={`text-[10px] font-bold uppercase tracking-widest mt-0.5 ${selectedPatient?.id === p.id ? 'text-white/70' : 'text-muted-foreground'}`}>Dr. {p.doctor}</p>
                    <Badge variant="outline" className={`mt-3 text-[8px] uppercase font-black tracking-tighter border-transparent ${selectedPatient?.id === p.id ? 'bg-white/20 text-white' : 'bg-muted/30 text-muted-foreground'}`}>{p.status}</Badge>
                  </div>
                ))
              )}
            </div>

            {/* Patient File View */}
            <div className="col-span-2 border border-white/10 rounded-[40px] p-8 bg-white/5 relative overflow-hidden">
              {!selectedPatient ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="p-8 rounded-full bg-white/5 border border-white/5 mb-6">
                     <CircleDot className="h-12 w-12 text-muted-foreground opacity-20" />
                  </div>
                  <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-muted-foreground">Synchronize with Subject to Begin</h4>
                </div>
              ) : (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="space-y-1">
                    <h3 className="text-3xl font-black italic uppercase tracking-tighter text-foreground">{selectedPatient.patient_name}</h3>
                    <p className="text-[10px] font-mono font-bold text-primary tracking-widest">ENCRYPTED ID: {selectedPatient.patient_id}</p>
                  </div>

                  {exploreVitals.length === 0 ? (
                    <div className="py-20 border border-dashed border-white/10 rounded-[30px] text-center">
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-30">Vitals Registry Empty</p>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                         <Activity className="h-3 w-3 text-primary" /> Live Biological Telemetry
                      </h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <VitalCard label="Blood Pressure" value={`${exploreVitals[0].bp_systolic}/${exploreVitals[0].bp_diastolic}`} unit="mmHg" />
                        <VitalCard label="Heart Rate" value={exploreVitals[0].heart_rate} unit="BPM" color="text-rose-400" />
                        <VitalCard label="Oxygen Sat" value={exploreVitals[0].oxygen} unit="%" color="text-sky-400" />
                        <VitalCard label="Temp Index" value={exploreVitals[0].temperature} unit="°F" color="text-amber-400" />
                        <VitalCard label="Serum Sugar" value={exploreVitals[0].sugar} unit="mg/dL" />
                        <VitalCard label="Mass Metric" value={exploreVitals[0].weight} unit="KG" />
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              <div className="absolute top-0 right-0 p-8">
                 <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

    </div>
  )
}


/* SMALL COMPONENTS */
function Stat({ title, value, icon }: any) {
  return (
    <Card className="border-0 shadow-lg bg-card/60 backdrop-blur-md transition-all hover:bg-card/80">
      <CardContent className="p-5 flex items-center gap-4">
        <div className="p-3 rounded-xl bg-white/5 border border-white/10 shadow-inner">
           {icon}
        </div>
        <div>
          <p className="text-xl font-black italic tracking-tighter text-foreground uppercase">{value}</p>
          <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{title}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function Box({ label, value, icon }: any) {
  return (
    <div className="p-3 bg-white/5 border border-white/5 rounded-2xl flex justify-between items-center transition-all hover:bg-white/10">
      <div className="flex items-center gap-2">
         {icon}
         <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{label}</span>
      </div>
      <span className="font-mono font-black text-xs text-foreground">{value}</span>
    </div>
  )
}

function VitalCard({ label, value, unit, color = "text-foreground" }: any) {
  return (
    <div className="p-4 rounded-3xl bg-white/5 border border-white/5 flex flex-col items-center justify-center text-center">
      <p className="text-[8px] text-muted-foreground uppercase font-black tracking-widest mb-1">{label}</p>
      <div className="flex items-baseline gap-1">
         <p className={`text-xl font-black italic tracking-tighter ${color}`}>{value}</p>
         <p className="text-[8px] font-black text-muted-foreground tracking-tighter">{unit}</p>
      </div>
    </div>
  )
}