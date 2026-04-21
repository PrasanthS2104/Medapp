'use client'

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Brain, TrendingUp, AlertTriangle, Lightbulb, Activity, Stethoscope, Clock, ShieldAlert, CheckCircle2, ChevronRight, Apple } from "lucide-react"

const HEALTH_TIPS = [
  {
    title: "Cardiovascular Focus",
    tip: "Encourage 30 minutes of daily brisk walking for high-risk cardiac profiles; correlates with 15% drop in readmission rates.",
    type: "Cardiology",
    icon: Activity
  },
  {
    title: "Hydration Protocol",
    tip: "Standardize 2.5L daily hydration mandates for post-op recovery patients to accelerate cellular repair.",
    type: "General Care",
    icon: Lightbulb
  },
  {
    title: "Nutritional Immunity",
    tip: "Supplement Vitamin D and Zinc for elderly populations admitted during winter months to lower infection risks.",
    type: "Geriatrics",
    icon: Apple
  },
  {
    title: "Stress Management",
    tip: "Implement 5-minute mindfulness breathing exercises pre-consultation for hypertension patients; reduces white-coat syndrome.",
    type: "Psychiatry",
    icon: Brain
  }
]

export default function AIPage() {
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [tipIndex, setTipIndex] = useState(0)

  useEffect(() => {
    fetchData()
    const int = setInterval(fetchData, 10000)
    
    // Rotate AI tips
    const tipInt = setInterval(() => {
        setTipIndex(prev => (prev + 1) % HEALTH_TIPS.length)
    }, 8000)

    return () => {
        clearInterval(int)
        clearInterval(tipInt)
    }
  }, [])

  const fetchData = async () => {
    try {
      const res = await fetch("/api/stats/", { cache: 'no-store' })
      if (!res.ok) throw new Error("Failed to fetch stats")
      setData(await res.json())
    } catch (err: any) {
      console.error(err)
      setError("Could not load AI network data")
    } finally {
      setLoading(false)
    }
  }

  if (error) return (
      <div className="p-6">
          <div className="bg-destructive/10 border border-destructive/20 text-destructive p-6 rounded-2xl flex items-center gap-4">
              <ShieldAlert className="h-6 w-6" />
              <p className="font-bold tracking-widest uppercase">{error}</p>
          </div>
      </div>
  )

  const riskScore = data ? Math.min(100, Math.round(((data.waiting_queue * 2) + (data.emergency_cases * 10)) / (data.total_patients || 1) * 10)) : 0
  const riskLevel = riskScore > 75 ? 'Critical' : riskScore > 40 ? 'Elevated' : 'Optimum'
  const currentTip = HEALTH_TIPS[tipIndex]

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-2xl border border-border bg-card">
        <div className="flex items-center gap-4">
            <div className="p-3 bg-violet-500/10 rounded-xl border border-violet-500/20 shadow-inner">
                <Brain className="h-6 w-6 text-violet-400" />
            </div>
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
                    MedAPP AI Cortex <Badge className="bg-violet-500 hover:bg-violet-600 text-white font-bold tracking-widest text-[8px] uppercase">Beta</Badge>
                </h1>
                <p className="text-muted-foreground text-xs font-medium uppercase tracking-widest">Predictive Analytics & Smart Healthcare Guidance</p>
            </div>
        </div>
        <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">Neural Net Linked</span>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* PREDICTIONS */}
        <div className="lg:col-span-2 space-y-6">
            <Card className="border-0 shadow-lg bg-card/60 backdrop-blur-md overflow-hidden relative">
                <CardHeader className="pb-4 border-b border-border bg-muted/10">
                    <CardTitle className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-violet-400" />
                        Live Flow Projections
                    </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 relative z-10">
                    {loading ? <p className="text-sm font-mono tracking-widest animate-pulse opacity-50 uppercase">Calculating Synapses...</p> : (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-5 rounded-2xl bg-white/5 border border-white/5 relative overflow-hidden group">
                                    <h4 className="text-sm font-bold text-foreground mb-1">Expected Peak Surge</h4>
                                    <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">in approx. 45 Mins</p>
                                    <div className="mt-4 flex items-end gap-2">
                                        <p className="text-3xl font-bold tracking-tight text-amber-400">+{data.waiting_queue * 2}</p>
                                        <p className="text-[9px] uppercase font-bold text-muted-foreground pb-1">Proj. Patients</p>
                                    </div>
                                    <Clock className="absolute -right-4 -bottom-4 h-24 w-24 text-amber-400/5 group-hover:scale-110 transition-transform" />
                                </div>
                                <div className="p-5 rounded-2xl bg-white/5 border border-white/5 relative overflow-hidden group">
                                    <h4 className="text-sm font-bold text-foreground mb-1">Bed Saturation Risk</h4>
                                    <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">ICU Overload Vector</p>
                                    <div className="mt-4">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className={`text-[11px] font-bold uppercase tracking-widest ${riskLevel === 'Critical' ? 'text-rose-400' : 'text-emerald-400'}`}>{riskLevel}</span>
                                            <span className="text-[10px] font-mono text-muted-foreground">{riskScore}%</span>
                                        </div>
                                        <Progress value={riskScore} className={`h-1.5 ${riskLevel === 'Critical' ? 'bg-rose-500/20' : 'bg-primary/20'}`} />
                                    </div>
                                    <AlertTriangle className="absolute -right-4 -bottom-4 h-24 w-24 text-rose-500/5 group-hover:scale-110 transition-transform" />
                                </div>
                            </div>

                            <div className="bg-primary/5 border border-primary/20 p-4 rounded-xl flex items-start gap-4">
                                <div className="p-2 bg-primary/20 rounded-lg shrink-0">
                                    <CheckCircle2 className="h-5 w-5 text-primary" />
                                </div>
                                <div>
                                    <p className="font-bold text-sm tracking-tight mb-1">AI Logistics Recommendation</p>
                                    <p className="text-[11px] font-mono text-muted-foreground leading-relaxed">
                                        Based on an ongoing {data.emergency_cases} emergency cases influx, it is highly recommended to redirect General Ward staff to triage. Queue resolution efficiency is currently stable at {data.completed_today} daily clears.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* RAW DATA FEED */}
            <Card className="border-0 shadow-lg bg-card/60 backdrop-blur-md">
                <CardHeader className="pb-4 border-b border-border">
                    <CardTitle className="text-[10px] uppercase tracking-[0.2em] font-bold text-muted-foreground">Neural Data Weights</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-border">
                        {[
                            { label: 'Network Root', val: data?.total_patients || 0 },
                            { label: 'Active Pipeline', val: data?.today_appointments || 0 },
                            { label: 'Stall Factor', val: data?.waiting_queue || 0 },
                            { label: 'Clearance', val: data?.completed_today || 0 },
                        ].map((stat, i) => (
                            <div key={i} className="p-5 flex flex-col items-center justify-center text-center">
                                <p className="text-2xl font-black tracking-tighter">{stat.val}</p>
                                <p className="text-[8px] uppercase tracking-widest font-bold text-muted-foreground mt-1">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>

        {/* HEALTH TIPS AGENT */}
        <div className="space-y-6">
            <Card className="border-0 shadow-lg bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-transparent border-indigo-500/20 flex flex-col h-full rounded-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-8 opacity-20">
                    <currentTip.icon className="h-40 w-40 animate-pulse text-indigo-400" />
                </div>
                
                <CardHeader className="relative z-10 p-6 border-b border-indigo-500/10">
                    <div className="flex justify-between items-center">
                        <CardTitle className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-400 flex items-center gap-2">
                            <Stethoscope className="h-4 w-4" /> Smart Protocols
                        </CardTitle>
                        <Badge variant="outline" className="text-[8px] tracking-widest uppercase font-black bg-indigo-500/10 text-indigo-300 border-indigo-500/20">{currentTip.type}</Badge>
                    </div>
                </CardHeader>

                <CardContent className="p-8 relative z-10 flex-1 flex flex-col justify-center">
                    <h3 className="text-2xl font-black tracking-tight text-white mb-6">
                        {currentTip.title}
                    </h3>
                    <p className="text-[13px] leading-loose text-indigo-100/70 font-mono font-medium">
                        {currentTip.tip}
                    </p>

                    <div className="mt-10 flex gap-2 flex-wrap">
                        {HEALTH_TIPS.map((_, i) => (
                            <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === tipIndex ? 'w-8 bg-indigo-500' : 'w-2 bg-indigo-500/20'}`} />
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>

      </div>
    </div>
  )
}