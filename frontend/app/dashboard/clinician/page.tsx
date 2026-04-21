"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Bed as BedIcon,
  Zap,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  Stethoscope,
  Activity,
  Microscope,
  Heart,
  Baby,
  Home,
  UserCircle,
  Users
} from "lucide-react";

export default function ClinicianDashboardPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [queueEntries, setQueueEntries] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [vitals, setVitals] = useState<any[]>([]);
  const [beds, setBeds] = useState<any[]>([]);
  const [equipment, setEquipment] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const [stats, setStats] = useState<any>(null);
  const [activeQueueTab, setActiveQueueTab] = useState<'live' | 'completed'>('live');

  // ── FETCH DATA (UNIFIED) ───────────────────────────────────────────────────
  const fetchOperationsSync = useCallback(async () => {
    try {
      const res = await fetch("/api/operations/sync/", { cache: 'no-store' });
      if (!res.ok) throw new Error("Sync Failed");
      const data = await res.json();
      
      setAppointments(data.appointments);
      setQueueEntries(data.queue);
      setBeds(data.beds);
      setEquipment(data.equipment);
      setStats(data.stats);

      // Deep sync selected patient state
      if (selectedPatient) {
        const updated = data.appointments.find((a: any) => a.id === selectedPatient.id);
        if (updated && JSON.stringify(updated) !== JSON.stringify(selectedPatient)) {
          setSelectedPatient(updated);
        }
      }
      setLoading(false);
    } catch (e) {
      console.error(e);
    }
  }, [selectedPatient]);

  useEffect(() => {
    fetchOperationsSync();
    // High-speed polling (2 seconds)
    const interval = setInterval(fetchOperationsSync, 2000);
    return () => clearInterval(interval);
  }, [fetchOperationsSync]);

  // ── ACTIONS ────────────────────────────────────────────────────────────────

  const updateAppointmentStatus = async (id: number, status: string) => {
    setSyncing(true);
    try {
      const res = await fetch("/api/appointments/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status })
      });
      if (res.ok) {
        // Instant refreshing after action
        await fetchOperationsSync();
        // If completing, maybe clear selection
        if (status === 'completed') {
           setSelectedPatient(null);
        }
      }
    } catch (err) {
      console.log(err);
    } finally {
      setSyncing(false);
    }
  };

  const assignResource = async (resourceType: 'bed' | 'equipment', resourceId: number) => {
    if (!selectedPatient) return;
    setSyncing(true);
    try {
      const endpoint = resourceType === 'bed' ? `beds/${resourceId}/` : `equipment/${resourceId}/`;
      const res = await fetch(`/api/${endpoint}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: 'assign',
          patient: selectedPatient.patient_id
        })
      });
      if (res.ok) {
        await fetchOperationsSync();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSyncing(false);
    }
  };

  const handleSelectPatient = async (appointment: any) => {
    setSelectedPatient(appointment);
    try {
      const res = await fetch(
        `/api/vitals/?patient_id=${appointment.patient_id}`
      );
      const data = await res.json();
      setVitals(data);
    } catch (err) {
      console.log(err);
    }
  };

  // ── DERIVED ────────────────────────────────────────────────────────────────
  const appointmentsWithPriority = appointments.map(a => {
    const q = queueEntries.find((q: any) => q.appointment === a.id);
    return { ...a, priority: q?.priority || 'normal' };
  });

  const sortedAppointments = [...appointmentsWithPriority]
    .filter(a => ['waiting', 'checked-in', 'called', 'in-progress'].includes(a.status))
    .sort((a, b) => {
      const order: any = { emergency: 3, urgent: 2, normal: 1 };
      return (order[b.priority] || 0) - (order[a.priority] || 0);
    });

  const completedAppointments = appointmentsWithPriority
    .filter(a => a.status === 'completed')
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const availableBedsByType = (type: string) => beds.filter(b => b.bed_type === type && b.status === 'available');
  const availableEquipByType = (type: string) => equipment.filter(e => e.equipment_type === type && e.status === 'available');

  const handleNextPatient = () => {
    if (!sortedAppointments.length) return;
    if (!selectedPatient) {
      handleSelectPatient(sortedAppointments[0]);
      return;
    }
    const index = sortedAppointments.findIndex((a) => a.id === selectedPatient.id);
    if (index !== -1 && index < sortedAppointments.length - 1) {
      handleSelectPatient(sortedAppointments[index + 1]);
    } else if (index === -1) {
      handleSelectPatient(sortedAppointments[0]);
    }
  };

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* HEADER */}
      <div className="flex justify-between items-center py-2 px-1">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Stethoscope className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">{selectedPatient?.doctor || "Doctor Dashboard"}</h1>
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">{selectedPatient?.department || "Ready for Patients"}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="ghost" size="sm" onClick={() => fetchOperationsSync()} disabled={syncing} className="text-muted-foreground hover:text-foreground hover:bg-white/5">
            <RefreshCw className={`h-4 w-4 mr-2 ${(syncing || loading) ? 'animate-spin' : ''}`} /> Sync Live
          </Button>
          <Button onClick={handleNextPatient} className="bg-primary hover:bg-primary/90 text-white font-bold px-6 shadow-lg shadow-primary/20 rounded-xl">
            Next Patient →
          </Button>
        </div>
      </div>

      {/* STATS BAR */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Live Queue', val: sortedAppointments.length, icon: Users, color: 'text-sky-400', bg: 'bg-sky-500/10' },
          { label: 'History Today', val: completedAppointments.length, icon: Activity, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Free Beds', val: beds.filter(b => b.status === 'available').length, icon: BedIcon, color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
          { label: 'Urgent Cases', val: sortedAppointments.filter(a => a.priority === 'emergency').length, icon: AlertTriangle, color: 'text-rose-400', bg: 'bg-rose-500/10' },
        ].map((s, i) => (
          <Card key={i} className="border-0 shadow-sm bg-card hover:bg-accent/5 transition-colors group">
            <CardContent className="p-4 flex items-center gap-4 relative">
              <div className={`p-3 rounded-xl ${s.bg} ${s.color} transition-transform group-hover:scale-110`}>
                <s.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-card-foreground">{s.val}</p>
                <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT: QUEUE LIST */}
        <Card className="lg:col-span-3 border-0 shadow-sm flex flex-col h-[700px] bg-card overflow-hidden">
          <CardHeader className="border-b border-border px-4 py-5 flex-row items-center justify-between space-y-0">
             <div className="flex gap-4">
                <button 
                  onClick={() => setActiveQueueTab('live')}
                  className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${activeQueueTab === 'live' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  Live
                </button>
                <button 
                  onClick={() => setActiveQueueTab('completed')}
                  className={`text-[10px] font-bold uppercase tracking-[0.2em] transition-colors ${activeQueueTab === 'completed' ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  History
                </button>
             </div>
             <Users className={`h-3 w-3 ${activeQueueTab === 'live' ? 'text-primary' : 'text-muted-foreground'}`} />
          </CardHeader>
          <CardContent className="p-2 space-y-2 flex-1 overflow-y-auto custom-scrollbar">
            {loading ? <div className="p-8 text-center text-[10px] font-mono tracking-widest text-muted-foreground animate-pulse uppercase">Syncing Stream...</div> :
              (activeQueueTab === 'live' ? sortedAppointments : completedAppointments).map((a) => (
                <div
                  key={a.id}
                  onClick={() => handleSelectPatient(a)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer group ${selectedPatient?.id === a.id
                    ? "bg-primary text-white border-primary shadow-lg scale-[1.02]"
                    : "bg-muted/30 border-transparent hover:bg-muted/50"
                    }`}
                >
                  <div className="flex justify-between items-start">
                    <p className={`font-bold text-sm tracking-tight ${selectedPatient?.id === a.id ? 'text-white' : 'text-foreground'}`}>{a.patient_name}</p>
                    {a.priority === 'emergency' && <span className="animate-bounce">🚨</span>}
                  </div>
                  <div className="flex justify-between items-center mt-3">
                    <p className={`text-[9px] font-bold uppercase tracking-widest ${selectedPatient?.id === a.id ? 'text-white/70' : 'text-muted-foreground'}`}>{a.department}</p>
                    <Badge variant="outline" className={`text-[8px] uppercase font-bold tracking-widest px-1.5 h-4 border-current ${a.status === 'called' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                      a.status === 'in-progress' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        a.status === 'completed' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-muted text-muted-foreground border-transparent'
                      }`}>
                      {a.status}
                    </Badge>
                  </div>
                </div>
              ))
            }
          </CardContent>
        </Card>

        {/* RIGHT: PATIENT WORKSPACE */}
        <div className="lg:col-span-9 space-y-6 flex flex-col h-[700px]">
          {!selectedPatient ? (
            <Card className="flex-1 flex flex-col items-center justify-center bg-card border-dashed border-border gap-4">
              <div className="p-8 rounded-full bg-muted/20 border border-border">
                <UserCircle className="h-12 w-12 text-muted-foreground/30" />
              </div>
              <p className="font-bold text-[10px] tracking-[0.4em] uppercase text-muted-foreground">Secure Consultation Zone</p>
            </Card>
          ) : (
            <>
              <Card className="border-0 shadow-sm p-6 rounded-2xl bg-card">
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-6">
                  <div className="flex items-center gap-5">
                    <div className="w-16 h-16 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-xl font-bold shadow-inner">
                      {selectedPatient.patient_name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-foreground tracking-tight">{selectedPatient.patient_name}</h2>
                      <div className="flex gap-2 mt-2">
                        <Badge className="bg-primary/10 text-primary border-primary/20 text-[9px] font-bold uppercase tracking-widest">{selectedPatient.appointment_type}</Badge>
                        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
                          <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="text-[9px] font-bold uppercase text-emerald-400 tracking-widest">{selectedPatient.status}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 bg-muted/30 p-2 rounded-xl border border-border">
                    <Button variant="ghost" size="sm" className="text-orange-400 hover:bg-orange-500/10 font-bold text-[10px] uppercase tracking-widest" onClick={() => updateAppointmentStatus(selectedPatient.id, "called")}>Call</Button>
                    <Button variant="ghost" size="sm" className="text-emerald-400 hover:bg-emerald-500/10 font-bold text-[10px] uppercase tracking-widest" onClick={() => updateAppointmentStatus(selectedPatient.id, "in-progress")}>Admit</Button>
                    <Button className="bg-primary hover:bg-primary/90 text-white font-bold px-6 rounded-xl shadow-lg shadow-primary/20" onClick={() => updateAppointmentStatus(selectedPatient.id, "completed")}>Complete</Button>
                  </div>
                </div>

                {/* VITALS PANEL */}
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3 mt-8">
                  {[
                    { label: 'BP', val: vitals[0] ? `${vitals[0].bp_systolic}/${vitals[0].bp_diastolic}` : '--/--', icon: Activity, color: 'text-blue-400', bg: 'bg-blue-500/10' },
                    { label: 'Heart', val: vitals[0]?.heart_rate || '--', unit: 'bpm', icon: Heart, color: 'text-rose-400', bg: 'bg-rose-500/10' },
                    { label: 'Oxygen', val: vitals[0]?.oxygen || '--', unit: '%', icon: Zap, color: 'text-amber-400', bg: 'bg-amber-500/10' },
                    { label: 'Temp', val: vitals[0]?.temperature || '--', unit: '°C', icon: Activity, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                    { label: 'Sugar', val: vitals[0]?.sugar || '--', unit: 'mg/dl', icon: Microscope, color: 'text-violet-400', bg: 'bg-violet-500/10' },
                    { label: 'Weight', val: vitals[0]?.weight || '--', unit: 'kg', icon: UserCircle, color: 'text-slate-400', bg: 'bg-slate-500/10' },
                  ].map((v, i) => (
                    <div key={i} className="bg-muted/20 p-4 rounded-xl border border-border flex flex-col items-center justify-center gap-1 group hover:bg-muted/30 transition-all">
                      <v.icon className={`h-4 w-4 ${v.color} opacity-60 group-hover:opacity-100 transition-opacity`} />
                      <p className="text-lg font-bold tracking-tight text-foreground">{v.val}<span className="text-[9px] ml-0.5 text-muted-foreground font-normal uppercase">{v.unit}</span></p>
                      <p className="text-[8px] uppercase font-bold text-muted-foreground tracking-tighter">{v.label}</p>
                    </div>
                  ))}
                </div>

                {/* CURRENTLY ASSIGNED RESOURCES */}
                <div className="mt-8 pt-6 border-t border-border flex flex-wrap gap-2 items-center">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mr-2">Assigned Infrastructure:</span>
                  {beds.filter(b => b.patient === selectedPatient.patient_id).map(b => (
                    <Badge key={`b-${b.id}`} className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-bold text-[9px] uppercase tracking-widest px-3 py-1 flex items-center gap-2">
                      <BedIcon className="h-3 w-3" /> Bed {b.bed_number}
                    </Badge>
                  ))}
                  {equipment.filter(e => e.current_patient_name === selectedPatient.patient_name).map(e => (
                    <Badge key={`e-${e.id}`} className="bg-amber-500/10 text-amber-400 border-amber-500/20 font-bold text-[9px] uppercase tracking-widest px-3 py-1 flex items-center gap-2">
                      <Zap className="h-3 w-3" /> {e.name}
                    </Badge>
                  ))}
                  {beds.filter(b => b.patient === selectedPatient.patient_id).length === 0 && equipment.filter(e => e.current_patient_name === selectedPatient.patient_name).length === 0 && (
                    <span className="text-[10px] italic text-muted-foreground">None</span>
                  )}
                </div>
              </Card>

              {/* RESOURCE ADMISSION SECTION */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 overflow-hidden">
                {/* BEDS */}
                <Card className="bg-card border-0 shadow-sm flex flex-col p-5 rounded-2xl">
                  <h3 className="text-[10px] font-bold flex items-center gap-2 tracking-[0.2em] uppercase text-muted-foreground mb-6">
                    <BedIcon className="h-4 w-4" /> Bed Admission Control
                  </h3>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-4 overflow-y-auto px-1 flex-1">
                    {['icu', 'general', 'pediatric', 'maternity', 'private'].map(type => {
                      const avail = availableBedsByType(type);
                      return (
                        <div key={type} className="space-y-2">
                          <div className="flex justify-between items-center px-1">
                            <span className="text-[9px] uppercase font-bold text-muted-foreground tracking-widest">{type}</span>
                            <Badge variant="outline" className={`text-[8px] font-bold border-0 ${avail.length > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                              {avail.length} FREE
                            </Badge>
                          </div>
                          <Select onValueChange={(val) => assignResource('bed', parseInt(val))} disabled={avail.length === 0 || syncing}>
                            <SelectTrigger className="bg-muted/30 border-border h-10 text-[10px] rounded-xl">
                              <SelectValue placeholder={avail.length > 0 ? `Select ${type}` : "None Available"} />
                            </SelectTrigger>
                            <SelectContent>
                              {avail.map(b => (
                                <SelectItem key={b.id} value={b.id.toString()}>Bed {b.bed_number}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      )
                    })}
                  </div>
                </Card>

                {/* EQUIPMENT */}
                <Card className="bg-card border-0 shadow-sm flex flex-col p-5 rounded-2xl">
                  <h3 className="text-[10px] font-bold flex items-center gap-2 tracking-[0.2em] uppercase text-muted-foreground mb-6">
                    <Zap className="h-4 w-4" /> Diagnostic Request
                  </h3>
                  <div className="space-y-4 overflow-y-auto px-1 flex-1">
                    {['x-ray', 'mri', 'ct', 'ultrasound'].map(type => {
                      const avail = availableEquipByType(type);
                      return (
                        <div key={type} className="flex items-center gap-4 bg-muted/20 p-3 rounded-xl border border-border group hover:bg-muted/30 transition-all">
                          <div className="flex-1">
                            <div className="flex justify-between items-center mb-2 px-1">
                              <span className="text-[9px] uppercase font-bold tracking-widest text-muted-foreground">{type} System</span>
                              <span className={`text-[9px] font-bold ${avail.length > 0 ? 'text-emerald-400' : 'text-rose-400'}`}>{avail.length} ACTIVE</span>
                            </div>
                            <Select onValueChange={(val) => assignResource('equipment', parseInt(val))} disabled={avail.length === 0 || syncing}>
                              <SelectTrigger className="bg-background border-border h-10 text-[10px] rounded-xl">
                                <SelectValue placeholder={`Select ${type.toUpperCase()}`} />
                              </SelectTrigger>
                              <SelectContent>
                                {avail.map(e => (
                                  <SelectItem key={e.id} value={e.id.toString()}>{e.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="pt-4">
                            <Button size="sm" variant="ghost" className="h-10 px-4 text-[9px] font-bold hover:bg-primary hover:text-white rounded-xl uppercase tracking-widest" disabled={avail.length === 0} onClick={() => { }}>Request</Button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </Card>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}