// 'use client'

// import { useEffect, useState } from "react"
// import { Card, CardContent } from '@/components/ui/card'
// import { Users, Calendar, Clock, AlertTriangle } from 'lucide-react'

// export function StatsCards() {

//   const [stats, setStats] = useState<any>(null)
//   const [error, setError] = useState("")
//   const [loading, setLoading] = useState(true)

//   useEffect(() => {
//     fetchStats()
//   }, [])

//   const fetchStats = async () => {
//     try {
//       const res = await fetch("http://127.0.0.1:8000/api/stats/")

//       if (!res.ok) {
//         throw new Error("Failed to fetch stats")
//       }

//       const data = await res.json()
//       setStats(data)

//     } catch (err) {
//       console.error(err)
//       setError("Could not load stats")
//     } finally {
//       setLoading(false)
//     }
//   }

//   if (loading) {
//     return <p>Loading stats...</p>
//   }

//   if (error) {
//     return <p className="text-red-500">{error}</p>
//   }

//   return (
//     <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

//       <Card>
//         <CardContent className="p-5">
//           <p className="text-sm text-muted-foreground">Total Patients</p>
//           <p className="text-2xl font-bold">{stats.total_patients}</p>
//         </CardContent>
//       </Card>

//       <Card>
//         <CardContent className="p-5">
//           <p className="text-sm text-muted-foreground">Today's Appointments</p>
//           <p className="text-2xl font-bold">{stats.today_appointments}</p>
//         </CardContent>
//       </Card>

//       <Card>
//         <CardContent className="p-5">
//           <p className="text-sm text-muted-foreground">Waiting Queue</p>
//           <p className="text-2xl font-bold">{stats.waiting_queue}</p>
//         </CardContent>
//       </Card>

//       <Card>
//         <CardContent className="p-5">
//           <p className="text-sm text-muted-foreground">Emergency Cases</p>
//           <p className="text-2xl font-bold">{stats.emergency_cases}</p>
//         </CardContent>
//       </Card>

//     </div>
//   )
// }
'use client'

import { useEffect, useState, useRef } from "react"
import { Card, CardContent } from '@/components/ui/card'
import { Users, Calendar, Clock, AlertTriangle, TrendingUp, Timer, Quote } from 'lucide-react'
import { Area, AreaChart, ResponsiveContainer } from 'recharts'

const generateTrendData = (val: number) =>
  Array.from({ length: 12 }, () => ({ value: Math.floor(val * (0.8 + Math.random() * 0.4)) }))

// ── Rotating medical thoughts ────────────────────────────────────────────────
const THOUGHTS = [
  { quote: "The greatest medicine of all is to teach people how not to need it.", author: "Hippocrates" },
  { quote: "Every patient carries her or his own doctor inside.", author: "Albert Schweitzer" },
  { quote: "Medicine is not only a science; it is also an art.", author: "Paracelsus" },
  { quote: "The art of medicine consists of amusing the patient while nature cures the disease.", author: "Voltaire" },
  { quote: "Wherever the art of medicine is loved, there is also a love of humanity.", author: "Hippocrates" },
  { quote: "To cure sometimes, to relieve often, to comfort always.", author: "Old Medical Proverb" },
  { quote: "Fast triage. Calm response. That's effective emergency care.", author: "MedFlow Protocol" },
  { quote: "A warm greeting is the start of good clinical care.", author: "Florence Nightingale" },
  { quote: "The body heals with play, the mind heals with laughter, and the spirit heals with joy.", author: "Proverb" },
  { quote: "In the ICU, one minute matters. In triage, one decision matters most.", author: "Emergency Medicine" },
]

export function StatsCards() {
  const [stats, setStats] = useState<any>(null)
  const [queue, setQueue] = useState<any[]>([])
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  const [now, setNow] = useState(new Date())
  const [quoteIndex, setQuoteIndex] = useState(0)
  const [quoteVisible, setQuoteVisible] = useState(true)

  // ── Live clock (every second) ──────────────────────────────────────────
  useEffect(() => {
    const tick = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(tick)
  }, [])

  // ── Rotating quotes every 45 seconds ─────────────────────────────────
  useEffect(() => {
    const rotate = setInterval(() => {
      setQuoteVisible(false)
      setTimeout(() => {
        setQuoteIndex(i => (i + 1) % THOUGHTS.length)
        setQuoteVisible(true)
      }, 600)
    }, 45000)
    return () => clearInterval(rotate)
  }, [])

  // ── Fetch stats + queue ───────────────────────────────────────────────
  useEffect(() => {
    fetchAll()
    const interval = setInterval(fetchAll, 10000)
    return () => clearInterval(interval)
  }, [])

  const fetchAll = async () => {
    try {
      const [statsRes, queueRes] = await Promise.all([
        fetch("/api/stats/", { cache: 'no-store' }),
        fetch("/api/queue/", { cache: 'no-store' }),
      ])
      if (statsRes.ok) setStats(await statsRes.json())
      if (queueRes.ok) setQueue(await queueRes.json())
    } catch (err) {
      console.error(err)
      setError("Could not load stats")
    } finally {
      setLoading(false)
    }
  }

  // ── Average wait time (minutes) from active queue entries ─────────────
  const avgWaitMinutes = (() => {
    const active = queue.filter(q => q.status === 'waiting' || q.status === 'called')
    if (!active.length) return null
    const waits = active.map(q => {
      if (!q.check_in_time) return 0
      return Math.floor((now.getTime() - new Date(q.check_in_time).getTime()) / 60000)
    })
    return Math.round(waits.reduce((a, b) => a + b, 0) / waits.length)
  })()

  if (loading) return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="h-32 animate-pulse bg-muted/20 border-border/50" />
        ))}
      </div>
    </div>
  )

  if (error) return <p className="text-red-500 font-bold p-4 bg-red-500/10 rounded-xl">{error}</p>

  const items = [
    { label: 'Total Patients', val: stats.total_patients, icon: Users, color: 'text-sky-400', chartColor: '#0ea5e9' },
    { label: "Today's Appts", val: stats.today_appointments, icon: Calendar, color: 'text-indigo-400', chartColor: '#818cf8' },
    { label: 'Waiting Queue', val: stats.waiting_queue, icon: Clock, color: 'text-amber-400', chartColor: '#fbbf24' },
    { label: 'Emergency', val: stats.emergency_cases, icon: AlertTriangle, color: 'text-rose-400', chartColor: '#fb7185' },
  ]

  const thought = THOUGHTS[quoteIndex]

  return (
    <div className="space-y-5">

      {/* ── EMERGENCY ALERT ─────────────────────────────────────────────── */}
      {stats.emergency_cases > 0 && (
        <div className="p-4 rounded-xl bg-destructive/15 border border-destructive/30 flex items-center justify-between shadow-lg shadow-destructive/10 animate-in fade-in slide-in-from-top-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-destructive/20 rounded-full animate-pulse">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <h3 className="font-bold text-destructive text-lg">Emergency Alert Active</h3>
              <p className="text-sm text-destructive/90 font-medium">
                <span className="font-bold text-lg">{stats.emergency_cases}</span> emergency case{stats.emergency_cases === 1 ? '' : 's'} require immediate attention.
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-destructive/20 text-destructive border border-destructive/30">
            <div className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider">Critical Priority</span>
          </div>
        </div>
      )}

      {/* ── LIVE CLOCK + AVG WAIT + QUOTE ────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Live Clock */}
        <Card className="border-0 shadow-sm bg-card/60 backdrop-blur-md overflow-hidden">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/10">
              <Clock className="h-5 w-5 text-sky-400" />
            </div>
            <div>
              <p className="text-2xl font-black font-mono tracking-tight text-foreground tabular-nums">
                {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })}
              </p>
              <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest mt-0.5">
                {now.toLocaleDateString('en-IN', { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' })}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Avg Wait Time */}
        <Card className="border-0 shadow-sm bg-card/60 backdrop-blur-md overflow-hidden">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/10">
              <Timer className="h-5 w-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-end gap-1">
                <p className="text-2xl font-black font-mono tracking-tight text-foreground tabular-nums">
                  {avgWaitMinutes !== null ? avgWaitMinutes : '--'}
                </p>
                <p className="text-sm font-bold text-muted-foreground mb-0.5">min</p>
              </div>
              <p className="text-[10px] font-bold uppercase text-muted-foreground tracking-widest mt-0.5">
                Avg Wait · {queue.filter(q => q.status === 'waiting' || q.status === 'called').length} active
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Rotating Quote */}
        <Card className="border-0 shadow-sm bg-gradient-to-br from-primary/10 to-indigo-500/5 overflow-hidden relative">
          <CardContent className="p-5 flex items-start gap-3 h-full">
            <Quote className="h-4 w-4 text-primary/50 flex-shrink-0 mt-0.5" />
            <div
              style={{
                opacity: quoteVisible ? 1 : 0,
                transition: 'opacity 0.5s ease-in-out',
              }}
            >
              <p className="text-xs font-semibold text-foreground leading-relaxed italic">
                "{thought.quote}"
              </p>
              <p className="text-[10px] font-bold uppercase text-primary/70 tracking-widest mt-2">
                — {thought.author}
              </p>
            </div>
          </CardContent>
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
        </Card>
      </div>

      {/* ── STATS GRID ───────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((item, i) => (
          <Card key={i} className="relative overflow-hidden border-0 shadow-lg bg-card/60 backdrop-blur-md group hover:bg-card/80 transition-all duration-300">
            <div className="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={generateTrendData(item.val)}>
                  <Area type="monotone" dataKey="value" stroke={item.chartColor} fill={item.chartColor} strokeWidth={2} isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <CardContent className="p-6 relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl bg-white/5 border border-white/10 ${item.color} shadow-inner`}>
                  <item.icon className="h-5 w-5" />
                </div>
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-success/10 border border-success/20">
                  <div className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                  <span className="text-[9px] font-bold uppercase text-success tracking-widest leading-none">Live</span>
                </div>
              </div>

              <div>
                <p className="text-3xl font-bold tracking-tight text-foreground">{item.val}</p>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-[0.15em]">{item.label}</p>
                  {item.val > 0 && (
                    <span className="flex items-center text-[9px] font-bold text-success bg-success/10 px-1 rounded">
                      <TrendingUp className="h-2 w-2 mr-0.5" /> Live
                    </span>
                  )}
                </div>
              </div>
            </CardContent>

            <div className="absolute inset-0 shimmer opacity-0 group-hover:opacity-10 pointer-events-none transition-opacity" />
          </Card>
        ))}
      </div>
    </div>
  )
}
