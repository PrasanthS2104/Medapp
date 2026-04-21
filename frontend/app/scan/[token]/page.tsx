import { notFound } from "next/navigation"

import { Activity, UserCircle, Phone, Droplet, Hash, FileText, HeartPulse, User, ShieldAlert, BadgeInfo } from "lucide-react"

async function getPatientByToken(token: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/scan/${token}/`, {
      cache: "no-store"
    })

    if (!res.ok) return null

    return res.json()
  } catch {
    return null
  }
}

export default async function ScanPage({ params }: { params: { token: string } }) {

  const result = await getPatientByToken(params.token)

  if (!result) return notFound()

  const { patient } = result

  return (
    <div className="min-h-screen bg-background relative flex items-center justify-center p-4">
      {/* Dynamic Background Effects */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] opacity-50 translate-x-1/3 -translate-y-1/4" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-500/20 rounded-full blur-[120px] opacity-50 -translate-x-1/3 translate-y-1/4" />

      <div className="max-w-md w-full relative z-10 space-y-6">

        {/* Verification Badge */}
        <div className="flex items-center justify-center gap-3 mb-8">
            <div className="h-10 w-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                <ShieldAlert className="h-5 w-5 text-emerald-400" />
            </div>
            <div className="text-left">
                <h1 className="text-xl font-bold tracking-tight text-foreground uppercase">Verified Record</h1>
                <p className="text-[10px] uppercase tracking-[0.2em] font-black text-emerald-500">Live MedFlow Passport</p>
            </div>
        </div>

        {/* ID Card */}
        <div className="bg-card/60 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden relative group">
          {/* Top aesthetic bar */}
          <div className="h-2 w-full bg-gradient-to-r from-primary via-emerald-500 to-primary" />
          
          <div className="p-8">
              <div className="flex justify-between items-start mb-8">
                  <div className="flex items-center gap-4">
                      <div className="h-16 w-16 rounded-2xl bg-primary/10 border-2 border-primary/20 flex items-center justify-center text-primary shadow-inner">
                          {patient.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div>
                          <h2 className="text-3xl font-black text-foreground tracking-tight">{patient.name}</h2>
                          <div className="flex items-center gap-2 mt-1">
                              <BadgeInfo className="h-3 w-3 text-muted-foreground" />
                              <p className="font-mono text-xs text-muted-foreground font-bold tracking-widest">{patient.patient_id}</p>
                          </div>
                      </div>
                  </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-8">
                <div className="bg-muted/30 border border-border p-4 rounded-2xl flex flex-col items-center text-center justify-center gap-1 group-hover:bg-muted/40 transition-colors">
                    <UserCircle className="h-4 w-4 text-sky-400 mb-1" />
                    <p className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">Demography</p>
                    <p className="text-sm font-bold text-foreground">
                        {patient.age}y <span className="mx-1 text-border">|</span> <span className="capitalize">{patient.gender?.charAt(0) || "X"}</span>
                    </p>
                </div>
                <div className="bg-rose-500/5 border border-rose-500/10 p-4 rounded-2xl flex flex-col items-center text-center justify-center gap-1 group-hover:bg-rose-500/10 transition-colors">
                    <Droplet className="h-4 w-4 text-rose-400 mb-1" />
                    <p className="text-[9px] uppercase font-bold text-rose-500/70 tracking-widest">Blood Group</p>
                    <p className="text-sm font-bold text-rose-500">{patient.blood_type || "N/A"}</p>
                </div>
              </div>

              {patient.allergies && (
                <div className="mb-8 p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 text-amber-500">
                  <p className="text-[10px] uppercase tracking-widest font-black mb-2 flex items-center gap-2">
                    <HeartPulse className="h-3 w-3" /> Critical Alerts
                  </p>
                  <p className="text-sm font-bold leading-relaxed">{patient.allergies}</p>
                </div>
              )}

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-2 mb-3">
                        <Hash className="h-3 w-3 text-muted-foreground" />
                        <h3 className="text-[10px] font-bold text-muted-foreground tracking-widest uppercase">Coverage Profile</h3>
                    </div>
                    <p className="font-mono font-bold text-sm tracking-tight text-foreground">{patient.insurance_id || "Uninsured/Private"}</p>
                </div>
                  
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-2 mb-4">
                        <Phone className="h-3 w-3 text-muted-foreground" />
                        <h3 className="text-[10px] font-bold text-muted-foreground tracking-widest uppercase">Communication Protocol</h3>
                    </div>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center border-b border-white/5 pb-2">
                            <span className="text-xs text-muted-foreground font-medium">Direct Comms</span>
                            <span className="text-sm font-bold text-foreground">{patient.phone || "--"}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs text-muted-foreground font-medium">Network</span>
                            <span className="text-sm font-bold text-foreground truncate pl-4 max-w-[200px]" title={patient.email}>{patient.email || "--"}</span>
                        </div>
                    </div>
                </div>

                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20">
                    <div className="flex items-center justify-between mb-4">
                       <h3 className="text-[10px] font-black text-rose-400 tracking-widest uppercase flex items-center gap-2">
                           In Case of Emergency
                       </h3>
                       <div className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground mb-1">
                        {patient.emergency_contact_name || "Unverified Contact"}
                      </p>
                      <div className="flex justify-between items-center mt-2">
                          <p className="text-[10px] text-muted-foreground font-bold tracking-widest uppercase">{patient.emergency_contact_relationship || "Relation N/A"}</p>
                          <p className="font-mono text-sm font-bold text-rose-400">{patient.emergency_contact_phone || "--"}</p>
                      </div>
                    </div>
                </div>
              </div>

          </div>
        </div>

        <p className="text-center text-[9px] uppercase tracking-widest text-muted-foreground mt-8 opacity-50">
           End of encrypted record
        </p>

      </div>
    </div>
  )
}