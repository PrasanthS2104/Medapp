'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Activity,
  Clock,
  Users,
  AlertTriangle,
  Play,
  SkipForward,
  Timer,
  TrendingDown,
  Building2,
  RefreshCw,
  CalendarDays,
  CalendarClock,
  ListFilter,
  ShieldCheck,
  Zap,
  Loader2,
  Volume2
} from 'lucide-react'

export default function QueuePage() {
  const [queue, setQueue] = useState<any[]>([])
  const [appointments, setAppointments] = useState<any[]>([])
  const [departments, setDepartments] = useState<any[]>([])
  const [selectedDepartment, setSelectedDepartment] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [activeTab, setActiveTab] = useState<'live' | 'today' | 'upcoming'>('live')
  const [dateFilter, setDateFilter] = useState<string>('')
  const [currentTime, setCurrentTime] = useState<Date | null>(null)
  const prevEmergencyIds = useRef<Set<number>>(new Set())

  // ── UNIFIED SYNC ──────────────────────────────────────────────────────────
  const fetchOperationsSync = async () => {
    try {
      const res = await fetch("/api/operations/sync/", { cache: 'no-store' });
      if (!res.ok) throw new Error("Sync Failed");
      const data = await res.json();
      
      setQueue(data.queue);
      setAppointments(data.appointments);
      // stats are available in data.stats if needed
      setError("");
    } catch (err) {
      console.error(err);
      setError("Sync Latency Detected");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setCurrentTime(new Date());
    fetchOperationsSync();
    fetchDepartments();
    
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    // High-speed operational polling (2 seconds)
    const queuePoll = setInterval(fetchOperationsSync, 2000);
    
    return () => {
      clearInterval(timer);
      clearInterval(queuePoll);
    };
  }, []);

  useEffect(() => {
    const currentEmergencies = queue.filter(q => q.priority === 'emergency' && q.status === 'waiting')
    const newEmergencies = currentEmergencies.filter(e => !prevEmergencyIds.current.has(e.id))

    if (newEmergencies.length > 0) {
      playAlert()
      newEmergencies.forEach(e => prevEmergencyIds.current.add(e.id))
    }
  }, [queue])

  const playAlert = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioCtx.createOscillator()
      const gainNode = audioCtx.createGain()

      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime)
      oscillator.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.5)

      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5)

      oscillator.connect(gainNode)
      gainNode.connect(audioCtx.destination)

      oscillator.start()
      oscillator.stop(audioCtx.currentTime + 0.5)
    } catch (e) {
      console.warn("Audio alert failed:", e)
    }
  }

  // Removed fetchQueue and fetchAppointments as they are replaced by fetchOperationsSync

  const fetchDepartments = async () => {
    try {
      const res = await fetch("/api/departments/", { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        setDepartments(data)
      }
    } catch (err) {
      console.log(err)
    }
  }

  // Removed fetchAppointments

  const handleUpdateStatus = async (id: number, currentStatus: string, action?: 'call' | 'admit' | 'complete') => {
    let newStatus = currentStatus;
    if (action === 'call') newStatus = 'called';
    else if (action === 'admit') newStatus = 'in-progress';
    else if (action === 'complete') newStatus = 'completed';

    try {
      const res = await fetch("/api/queue/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus })
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || data.detail || "Sync Failed")
      }
       
      // Instant feedback
      await fetchOperationsSync()
    } catch (err: any) {
      console.error(err)
      setError(`Status Sync Error: ${err.message}`)
    }
  }

  const CallTimer = ({ startTime }: { startTime: string }) => {
    const [timeLeft, setTimeLeft] = useState("");
    const [isExpired, setIsExpired] = useState(false);
    useEffect(() => {
      const calculate = () => {
        const start = new Date(startTime).getTime();
        const now = new Date().getTime();
        const elapsed = (now - start);
        const total = 5 * 60 * 1000;
        const remaining = total - elapsed;
        if (remaining <= 0) {
          setTimeLeft("EXPIRED!");
          setIsExpired(true);
          return;
        }
        setIsExpired(false);
        const mins = Math.floor(remaining / 60000);
        const secs = Math.floor((remaining % 60000) / 1000);
        setTimeLeft(`${mins}:${secs < 10 ? '0' : ''}${secs}`);
      };
      const t = setInterval(calculate, 1000);
      calculate();
      return () => clearInterval(t);
    }, [startTime]);

    return (
      <div className={`flex flex-col items-center border px-3 py-1.5 rounded-xl min-w-[70px] ${isExpired ? 'bg-rose-500/10 border-rose-500/30' : 'bg-amber-500/10 border-amber-500/30'}`}>
        <p className={`text-[8px] font-black uppercase tracking-widest ${isExpired ? 'text-rose-500' : 'text-amber-500'}`}>
          {isExpired ? 'Send Reminder' : 'Arriving'}
        </p>
        <p className={`text-sm font-mono font-black leading-none mt-1 ${isExpired ? 'text-rose-500 animate-pulse' : 'text-amber-500'}`}>{timeLeft}</p>
      </div>
    );
  };

  const filteredQueue = selectedDepartment === 'all'
    ? queue
    : queue.filter(q => q.department === selectedDepartment)

  const activeQueue = filteredQueue.filter(q => q.status !== 'completed' && q.status !== 'no-show')
  const historyQueue = filteredQueue.filter(q => q.status === 'completed' || q.status === 'no-show')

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
      case 'called': return 'bg-sky-500/10 text-sky-400 border-sky-500/20'
      case 'completed': return 'bg-primary/10 text-primary border-primary/20'
      default: return 'bg-muted/30 text-muted-foreground border-transparent'
    }
  }

  const getWaitInfo = (checkInTimeStr: string | undefined) => {
    if (!checkInTimeStr) return { color: 'text-emerald-400', minutes: 0 }
    const checkIn = new Date(checkInTimeStr)
    const now = new Date()

    // Only show minutes if it's from today, otherwise show 'NEW' or short date
    const waitMs = now.getTime() - checkIn.getTime()
    const waitMinutes = Math.floor(waitMs / 60000)

    const isToday = checkIn.toDateString() === now.toDateString()

    if (!isToday && waitMinutes > 1440) {
      return { color: 'text-muted-foreground', minutes: '--', label: 'PRIOR' }
    }

    if (waitMinutes > 30) return { color: 'text-rose-400', minutes: waitMinutes, label: 'CRITICAL' }
    if (waitMinutes > 15) return { color: 'text-amber-400', minutes: waitMinutes, label: 'ELEVATED' }
    return { color: 'text-emerald-400', minutes: waitMinutes, label: 'OPTIMAL' }
  }

  const queueStats = {
    totalWaiting: queue.filter(q => q.status === 'waiting').length,
    inProgress: queue.filter(q => q.status === 'in-progress').length,
    completedToday: queue.filter(q => q.status === 'completed').length,
    emergencies: queue.filter(q => q.priority === 'emergency').length
  }

  const todayStr = new Date().toISOString().slice(0, 10)
  const todayAppointments = appointments.filter(a => (a.date ? a.date.slice(0, 10) : '') === todayStr)
  const upcomingAppointments = appointments
    .filter(a => {
      const d = a.date ? a.date.slice(0, 10) : ''
      const target = dateFilter || todayStr
      return d > target
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

  return (
    <div className="space-y-8 page-fade-in pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 rounded-lg bg-primary/20 border border-primary/30">
              <ShieldCheck className="h-4 w-4 text-primary" />
            </div>
            <span className="text-[10px] uppercase font-black tracking-widest text-primary">Live Operations Console</span>
          </div>
          <h1 className="text-3xl font-black tracking-tighter uppercase italic">Queue Management</h1>
          <p className="text-xs text-muted-foreground font-medium">Real-time patient synchronization and flow optimization.</p>
        </div>
        <div className="flex items-center gap-6 bg-card/60 backdrop-blur-xl border border-white/5 p-4 rounded-3xl">
          <div className="text-right">
            <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground mb-1">System Time</p>
            <p className="text-xl font-mono font-black text-foreground">
              {currentTime ? currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '--:--:--'}
            </p>
          </div>
          <div className="h-8 w-px bg-white/10" />
          <Button variant="ghost" size="icon" onClick={fetchOperationsSync} className="rounded-2xl hover:bg-white/5">
            <RefreshCw className="h-5 w-5 text-primary" />
          </Button>
        </div>
      </div>

      {error && <p className="text-rose-400 font-black text-xs uppercase bg-rose-500/10 p-4 rounded-2xl border border-rose-500/20">{error}</p>}

      {/* ── TAB BAR ────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-card/40 backdrop-blur-md rounded-[24px] border border-white/5">
        <TabButton active={activeTab === 'live'} onClick={() => setActiveTab('live')} icon={<Activity className="h-4 w-4 text-emerald-400" />} label="Live Stream" count={activeQueue.length} />
        <TabButton active={activeTab === 'today'} onClick={() => setActiveTab('today')} icon={<CalendarDays className="h-4 w-4 text-sky-400" />} label="Today Schedule" count={todayAppointments.length} />
        <TabButton active={activeTab === 'upcoming'} onClick={() => setActiveTab('upcoming')} icon={<CalendarClock className="h-4 w-4 text-indigo-400" />} label="Projections" count={upcomingAppointments.length} />

        {activeTab === 'upcoming' && (
          <div className="flex items-center gap-3 ml-auto pr-4">
            <input
              type="date"
              value={dateFilter}
              onChange={e => setDateFilter(e.target.value)}
              className="text-[10px] font-bold uppercase tracking-widest bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-foreground focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* ── LIVE QUEUE CONTENT ── */}
      {activeTab === 'live' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MiniStat label="Waiting" val={queueStats.totalWaiting} color="text-amber-400" icon={<Users />} />
            <MiniStat label="In Progress" val={queueStats.inProgress} color="text-emerald-400" icon={<Play />} />
            <MiniStat label="Resolved" val={queueStats.completedToday} color="text-primary" icon={<Timer />} />
            <MiniStat label="Dept Emergency" val={queueStats.emergencies} color="text-rose-400" icon={<AlertTriangle />} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Filter Side */}
            <div className="lg:col-span-4 space-y-6">
              <Card className="border-0 shadow-xl bg-card/60 backdrop-blur-md rounded-[32px] overflow-hidden">
                <CardHeader className="pb-4 bg-white/5 border-b border-white/5">
                  <CardTitle className="text-xs uppercase font-black tracking-widest flex items-center gap-2">
                    <Building2 className="h-3 w-3 text-primary" /> Sector Filter
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                    <SelectTrigger className="rounded-2xl border-white/10 bg-white/5 h-12 font-bold text-xs uppercase tracking-widest">
                      <SelectValue placeholder="All Sectors" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover/90 backdrop-blur-xl border-white/10">
                      <SelectItem value="all" className="font-bold text-[10px] uppercase">Universal Scope</SelectItem>
                      {departments.map(dept => (
                        <SelectItem key={dept.id} value={dept.name} className="font-bold text-[10px] uppercase">{dept.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="space-y-2 max-h-[400px] overflow-y-auto custom-scrollbar">
                    {departments.filter(d => d.name !== "Unassigned").map(dept => (
                      <div
                        key={dept.id}
                        className={`p-4 rounded-2xl cursor-pointer transition-all border ${selectedDepartment === dept.name ? 'bg-primary/10 border-primary/40 shadow-lg shadow-primary/5' : 'bg-white/5 border-white/5 hover:border-white/10'
                          }`}
                        onClick={() => setSelectedDepartment(dept.name)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-black text-[11px] uppercase tracking-widest">{dept.name}</span>
                          <div className={`h-1.5 w-1.5 rounded-full ${queue.filter(q => q.department === dept.name && q.status !== 'completed' && q.status !== 'no-show').length > 5 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'}`} />
                        </div>
                        <div className="flex justify-between items-center mt-3">
                          <div className="flex items-center gap-1.5 text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                            <Users className="h-3 w-3" /> {queue.filter(q => q.department === dept.name && q.status !== 'completed' && q.status !== 'no-show').length} Active
                          </div>
                          <div className="text-[9px] font-mono text-muted-foreground">{dept.occupiedBeds}/{dept.totalBeds} BEDS</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Feed Main */}
            <div className="lg:col-span-8">
              <Card className="border-0 shadow-2xl bg-card/60 backdrop-blur-md rounded-[32px] overflow-hidden h-full">
                <CardHeader className="pb-4 bg-white/5 border-b border-white/5">
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-xs uppercase font-black tracking-widest flex items-center gap-2">
                      <Zap className="h-3 w-3 text-emerald-400" /> Live Operational Stream
                    </CardTitle>
                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[8px] font-black uppercase tracking-widest text-emerald-500">Synchronized</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  {loading ? (
                    <div className="py-20 flex flex-col items-center justify-center opacity-30">
                      <RefreshCw className="h-10 w-10 animate-spin mb-4" />
                      <p className="text-[10px] font-black uppercase tracking-widest">Fetching Encrypted Stream...</p>
                    </div>
                  ) : activeQueue.length === 0 ? (
                    <div className="py-20 flex flex-col items-center justify-center opacity-30">
                      <ShieldCheck className="h-10 w-10 mb-4" />
                      <p className="text-[10px] font-black uppercase tracking-widest">Sector Clear. No Active Subjects.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {activeQueue.map((entry) => {
                        const waitInfo = getWaitInfo(entry.check_in_time)
                        const isActive = entry.status === 'in-progress'
                        return (
                          <div key={entry.id} className={`p-6 rounded-[28px] border transition-all hover:scale-[1.01] ${isActive ? 'bg-primary/5 border-primary/30 shadow-xl shadow-primary/5' : 'bg-white/5 border-white/5 hover:border-white/10'
                            }`}>
                            <div className="flex items-center gap-6">
                              <div className={`flex items-center justify-center w-12 h-12 rounded-2xl font-black text-xl italic ${isActive ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-white/5 text-muted-foreground border border-white/10'
                                }`}>
                                {isActive ? <Play className="h-6 w-6" /> : entry.position}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-1.5">
                                  <Avatar className="h-10 w-10 border-2 border-background shadow-lg">
                                    <AvatarFallback className="bg-muted text-foreground font-black text-xs uppercase">{entry.patient_name ? entry.patient_name.slice(0, 2).toUpperCase() : "XX"}</AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <p className="font-black text-sm uppercase tracking-tight italic text-foreground">{entry.patient_name || `SUBJECT #${entry.patient}`}</p>
                                    <p className="text-[10px] text-muted-foreground font-mono font-bold tracking-widest">{entry.patient_id_str || "SEC-UNKWN"}</p>
                                  </div>
                                  <Badge variant="outline" className={`text-[8px] font-black uppercase tracking-tighter ${getPriorityColor(entry.priority)}`}>{entry.priority}</Badge>
                                  <Badge variant="outline" className={`text-[8px] font-black uppercase tracking-tighter ${getStatusColor(entry.status)} ml-1`}>{entry.status}</Badge>
                                  {entry.appointment && <Badge variant="outline" className="text-[8px] font-black uppercase tracking-tighter bg-indigo-500/10 text-indigo-400 border-indigo-500/20 ml-1">APT #{entry.appointment}</Badge>}
                                </div>
                                <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                  <span className="flex items-center gap-1.5"><Building2 className="h-3 w-3" /> {entry.department || "GENERAL"}</span>
                                  <span className="flex items-center gap-1.5"><Clock className="h-3 w-3" /> {entry.check_in_time ? new Date(entry.check_in_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</span>
                                </div>
                              </div>

                              <div className="text-right flex items-center gap-6">
                                {entry.status === 'called' && entry.called_at && <CallTimer startTime={entry.called_at} />}

                                <div className="hidden lg:block text-center px-6 border-x border-white/5 min-w-[100px]">
                                  <p className={`text-2xl font-black font-mono tracking-tighter ${waitInfo.color}`}>{waitInfo.minutes}<span className="text-[10px] ml-1">min</span></p>
                                  <p className="text-[8px] font-black uppercase tracking-[0.2em] text-muted-foreground">Latency</p>
                                </div>

                                <div className="flex gap-2">
                                  {entry.status === 'waiting' && (
                                    <Button size="sm" className="rounded-xl h-10 bg-amber-500 hover:bg-amber-600 text-white font-black uppercase tracking-widest text-[10px] gap-2 px-4 shadow-lg shadow-amber-500/20" onClick={() => handleUpdateStatus(entry.id, entry.status, 'call')}>
                                      <Clock className="h-4 w-4" /> Call
                                    </Button>
                                  )}
                                  {(entry.status === 'waiting' || entry.status === 'called') && (
                                    <Button size="sm" className="rounded-xl h-10 bg-emerald-500 hover:bg-emerald-600 text-white font-black uppercase tracking-widest text-[10px] gap-2 px-4 shadow-lg shadow-emerald-500/20" onClick={() => handleUpdateStatus(entry.id, entry.status, 'admit')}>
                                      <Play className="h-4 w-4" /> Admit
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                      {historyQueue.length > 0 && (
                        <div className="mt-8 pt-8 border-t border-white/5 page-fade-in">
                          <h3 className="text-[10px] font-black flex items-center gap-2 uppercase tracking-widest text-muted-foreground mb-4">
                            <Timer className="h-3 w-3 text-primary" /> Past / History Box
                          </h3>
                          <div className="space-y-3 opacity-60 hover:opacity-100 transition-opacity">
                            {historyQueue.map(entry => (
                              <div key={entry.id} className="p-4 rounded-[20px] border border-white/5 bg-white/5 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center font-black text-[10px] uppercase text-primary border border-primary/20">
                                    {entry.patient_name ? entry.patient_name.slice(0, 2) : "XX"}
                                  </div>
                                  <div>
                                    <p className="font-black text-xs uppercase tracking-tight text-foreground">{entry.patient_name}</p>
                                    <p className="text-[9px] font-bold text-muted-foreground uppercase">{entry.department}</p>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <Badge variant="outline" className={`text-[7px] font-black uppercase tracking-tighter ${getStatusColor(entry.status)}`}>{entry.status}</Badge>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* ── TODAY SCHEDULE TAB ── */}
      {activeTab === 'today' && (
        <Card className="border-0 shadow-xl bg-card/60 backdrop-blur-md rounded-[32px] overflow-hidden page-fade-in">
          <CardHeader className="pb-4 bg-white/5 border-b border-white/5">
            <div className="flex justify-between items-center">
              <CardTitle className="text-xs uppercase font-black tracking-widest flex items-center gap-2">
                <CalendarDays className="h-3 w-3 text-sky-400" /> Operational Daily Plan
              </CardTitle>
              <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest bg-white/5 border-white/10">{todayAppointments.length} Entries</Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {todayAppointments.map(a => (
                <div key={a.id} className="p-5 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-4 group hover:border-sky-500/30 transition-all">
                  <div className="h-10 w-10 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center font-black text-xs uppercase italic border border-sky-500/20">{a.patient_name?.slice(0, 2)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-sm uppercase tracking-tight italic truncate text-foreground">{a.patient_name}</p>
                    <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">DR. {a.doctor} · {a.department}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-mono font-black text-foreground">{a.date ? new Date(a.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}</p>
                    <Badge variant="outline" className={`text-[7px] font-black uppercase tracking-tighter mt-1 ${getStatusColor(a.status)}`}>{a.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Wait Legend */}
      <div className="flex flex-wrap items-center justify-center gap-10 py-6 border-t border-white/5 mt-10 opacity-60">
        <LegendItem dot="bg-emerald-500" label="Normal Latency (0-15m)" />
        <LegendItem dot="bg-amber-500" label="Elevated Load (15-30m)" />
        <LegendItem dot="bg-rose-500" label="Critical Saturation (30m+)" />
      </div>
    </div>
  )
}

function TabButton({ active, onClick, icon, label, count }: any) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 px-6 py-3 rounded-[20px] text-[10px] font-black uppercase tracking-widest transition-all ${active ? 'bg-white/10 text-white shadow-[0_0_15px_rgba(255,255,255,0.05)] border border-white/10' : 'text-muted-foreground hover:text-white/70'
        }`}
    >
      {icon}
      {label}
      <Badge className="text-[8px] font-black bg-white/5 text-foreground border-white/10 ml-1">{count}</Badge>
    </button>
  )
}

function MiniStat({ label, val, color, icon }: any) {
  return (
    <Card className="border-0 bg-card/60 backdrop-blur-md rounded-3xl overflow-hidden hover:bg-card/80 transition-all group">
      <CardContent className="p-5 flex items-center justify-between">
        <div>
          <p className={`text-2xl font-black font-mono tracking-tighter group-hover:scale-110 transition-transform ${color}`}>{val}</p>
          <p className="text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-1">{label}</p>
        </div>
        <div className={`p-3 rounded-2xl bg-white/5 border border-white/10 ${color} shadow-inner`}>
          {icon}
        </div>
      </CardContent>
    </Card>
  )
}

function LegendItem({ dot, label }: any) {
  return (
    <div className="flex items-center gap-2">
      <div className={`h-2 w-2 rounded-full ${dot}`} />
      <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">{label}</span>
    </div>
  )
}