"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  Heart,
  Activity,
  Thermometer,
  Droplets,
  Scale,
  Brain,
  Search,
  ScanLine,
  Stethoscope,
  ClipboardList
} from "lucide-react";

export default function VitalsPage() {

  const [vitals, setVitals] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  
  const [searchId, setSearchId] = useState("");
  const [selectedPatientDetails, setSelectedPatientDetails] = useState<any>(null);

  const [form, setForm] = useState({
    patient: "",
    appointment: "",
    heart_rate: "",
    bp_systolic: "",
    bp_diastolic: "",
    temperature: "",
    oxygen: "",
    respiratory_rate: "",
    pain_score: "",
    sugar: "",
    weight: "",
    height: "",
  });

  useEffect(() => {
    fetchPatients();
    fetchVitals();
    fetchAppointments();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const pid = params.get("patient_id");

    if (pid) {
      setSearchId(pid);
      setForm((prev) => ({ ...prev, patient: pid }));
      fetchVitals(pid);
      // Auto-extract patient details if found
      const matched = patients.find(p => p.patient_id === pid);
      if(matched) setSelectedPatientDetails(matched);
    }
  }, [patients]);

  const fetchPatients = async () => {
    const res = await fetch("/api/patients/");
    const data = await res.json();
    setPatients(data);
  };

  const fetchAppointments = async () => {
    const res = await fetch("/api/appointments/");
    const data = await res.json();
    setAppointments(data);
  };

  const fetchVitals = async (patientId = "") => {
    let url = "/api/vitals/";
    if (patientId) url += `?patient_id=${patientId}`;

    const res = await fetch(url);
    const data = await res.json();
    setVitals(data);
  };

  const handleSearch = () => {
    if (!searchId) {
      alert("Enter Patient ID");
      return;
    }
    setForm({ ...form, patient: searchId });
    fetchVitals(searchId);
    const matched = patients.find(p => p.patient_id === searchId || p.phone === searchId);
    if(matched) {
      setSelectedPatientDetails(matched);
      setForm((f) => ({ ...f, patient: matched.patient_id }));
      fetchVitals(matched.patient_id);

      // ✅ AUTO-LINK TO RECENT ACTIVE APPOINTMENT
      const activeAppt = appointments
        .filter(a => a.patient_id === matched.patient_id && ['checked-in', 'called', 'in-progress'].includes(a.status))
        .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
      
      if(activeAppt) {
        setForm(f => ({ ...f, appointment: activeAppt.id }));
      }
    } else {
      setSelectedPatientDetails(null);
    }
  };

  const handleAddVitals = async () => {
    if (!form.patient) {
      alert("Please select the active Patient Context before saving.");
      return;
    }

    try {
      const res = await fetch("/api/vitals/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patient: form.patient,
          appointment: form.appointment,
          heart_rate: Number(form.heart_rate || 0),
          bp_systolic: Number(form.bp_systolic || 0),
          bp_diastolic: Number(form.bp_diastolic || 0),
          temperature: Number(form.temperature || 0),
          oxygen: Number(form.oxygen || 0),
          respiratory_rate: Number(form.respiratory_rate || 16),
          pain_score: Number(form.pain_score || 0),
          sugar: Number(form.sugar || 0),
          weight: Number(form.weight || 0),
          height: Number(form.height || 0),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Error saving vitals: " + (data.detail || "Server error"));
        return;
      }
      alert("Vitals captured successfully! ✅");

      // Reset form variables safely
      setForm((prev) => ({
        ...prev,
        heart_rate: "", bp_systolic: "", bp_diastolic: "", temperature: "",
        oxygen: "", respiratory_rate: "", pain_score: "", sugar: "", weight: "", height: ""
      }));
      fetchVitals(form.patient);

    } catch (err) {
      console.log(err);
      alert("Server error");
    }
  };

  // Helper functions
  const calculateBMI = () => {
    if (form.weight && form.height) {
      const h_m = Number(form.height) / 100;
      return (Number(form.weight) / (h_m * h_m)).toFixed(1);
    }
    return "--";
  };

  return (
    <div className="space-y-6">

      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Clinical Vitals Capture</h1>
          <p className="text-muted-foreground mt-1 text-sm font-medium">Record patient bio-measurements and track physiological status securely.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Data Entry */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* SEARCH & CONTEXT CARD */}
          <Card className="border-0 shadow-sm bg-card">
            <CardHeader className="pb-3 bg-muted/20">
              <CardTitle className="text-lg flex items-center gap-2">
                <Search className="w-5 h-5 text-primary" /> Patient Identification
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 grid md:grid-cols-2 gap-4">
              <div className="space-y-4 col-span-1 border-r pr-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter Patient ID or Scan QR..."
                    value={searchId}
                    onChange={(e) => setSearchId(e.target.value)}
                    className="focus-visible:ring-primary"
                  />
                  <Button onClick={handleSearch} className="bg-primary hover:bg-primary/90 text-white font-bold">
                    <ScanLine className="w-4 h-4 mr-2" /> Look up
                  </Button>
                </div>
                
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Context Override (Optional)</label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 mb-3"
                    value={form.patient}
                    onChange={(e) => {
                      const pid = e.target.value;
                      setForm({ ...form, patient: pid });
                      const matched = patients.find(p=>p.patient_id === pid);
                      setSelectedPatientDetails(matched);
                      fetchVitals(pid);

                      const activeAppt = appointments
                        .filter(a => a.patient_id === pid && ['checked-in', 'called', 'in-progress'].includes(a.status))
                        .sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
                      if(activeAppt) setForm(f => ({ ...f, appointment: activeAppt.id }));
                    }}
                  >
                    <option value="">-- Browse System Master List --</option>
                    {patients.map((p) => (
                      <option key={p.patient_id} value={p.patient_id}>{p.name} ({p.patient_id})</option>
                    ))}
                  </select>

                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1 block">Link to Appointment</label>
                  <select 
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:ring-2 focus:ring-primary"
                    value={form.appointment}
                    onChange={(e) => setForm({...form, appointment: e.target.value})}
                  >
                    <option value="">-- No Appointment (Walk-in) --</option>
                    {appointments
                      .filter(a => a.patient_id === form.patient)
                      .map(a => (
                        <option key={a.id} value={a.id}>
                          {new Date(a.date).toLocaleDateString()} - {a.department} ({a.status})
                        </option>
                      ))
                    }
                  </select>
                </div>
              </div>

              <div className="col-span-1 space-y-4 flex flex-col justify-end">
                 {selectedPatientDetails ? (
                   <div className="bg-success/10 border border-success/20 rounded-xl p-3 w-full">
                     <p className="text-sm font-bold text-success">✅ Context Locked: {selectedPatientDetails.name}</p>
                     <p className="text-xs text-success/70 mt-1">Ready for data entry. ID: {selectedPatientDetails.patient_id} • Age: {selectedPatientDetails.age}</p>
                   </div>
                 ) : (
                   <div className="bg-muted border border-border rounded-md p-3 w-full text-center">
                     <p className="text-xs font-semibold text-muted-foreground">No Patient Selected</p>
                   </div>
                 )}
              </div>
            </CardContent>
          </Card>

          {/* VITALS ENTRY GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <Card className="border-0 shadow-sm bg-card">
              <CardHeader className="py-3 px-4 bg-muted/30 border-b border-border flex flex-row items-center gap-2">
                <Heart className="w-4 h-4 text-destructive" />
                <CardTitle className="text-sm font-bold">Cardiovascular</CardTitle>
              </CardHeader>
              <CardContent className="p-4 grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="text-xs text-gray-500 font-semibold mb-1 block">Heart Rate (bpm)</label>
                  <Input type="number" placeholder="e.g. 72" value={form.heart_rate} onChange={(e)=>setForm({...form, heart_rate: e.target.value})} />
                </div>
                <div>
                   <label className="text-xs text-gray-500 font-semibold mb-1 block">BP Systolic</label>
                   <Input type="number" placeholder="mmHg" value={form.bp_systolic} onChange={(e)=>setForm({...form, bp_systolic: e.target.value})} />
                </div>
                <div>
                   <label className="text-xs text-gray-500 font-semibold mb-1 block">BP Diastolic</label>
                   <Input type="number" placeholder="mmHg" value={form.bp_diastolic} onChange={(e)=>setForm({...form, bp_diastolic: e.target.value})} />
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm bg-card">
              <CardHeader className="py-3 px-4 bg-muted/30 border-b border-border flex flex-row items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />
                <CardTitle className="text-sm font-bold">Respiratory / Pulmonology</CardTitle>
              </CardHeader>
              <CardContent className="p-4 grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 font-semibold mb-1 block">SpO2 (%)</label>
                  <Input type="number" placeholder="> 95%" value={form.oxygen} onChange={(e)=>setForm({...form, oxygen: e.target.value})} />
                </div>
                <div>
                   <label className="text-xs text-gray-500 font-semibold mb-1 block">Resp Rate</label>
                   <Input type="number" placeholder="breaths/min" value={form.respiratory_rate} onChange={(e)=>setForm({...form, respiratory_rate: e.target.value})} />
                </div>
                <div className="col-span-2">
                  <label className="text-xs text-gray-500 font-semibold mb-1 block">Core Temp (°F/°C)</label>
                  <div className="relative">
                    <Thermometer className="w-4 h-4 text-orange-500 absolute left-3 top-3" />
                    <Input type="number" className="pl-9" placeholder="98.6" value={form.temperature} onChange={(e)=>setForm({...form, temperature: e.target.value})} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm bg-card">
              <CardHeader className="py-3 px-4 bg-muted/30 border-b border-border flex flex-row items-center gap-2">
                <Scale className="w-4 h-4 text-warning" />
                <CardTitle className="text-sm font-bold">Anthropometrics & BMI</CardTitle>
              </CardHeader>
              <CardContent className="p-4 grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 font-semibold mb-1 block">Weight (kg)</label>
                  <Input type="number" placeholder="e.g. 70" value={form.weight} onChange={(e)=>setForm({...form, weight: e.target.value})} />
                </div>
                <div>
                   <label className="text-xs text-gray-500 font-semibold mb-1 block">Height (cm)</label>
                   <Input type="number" placeholder="e.g. 175" value={form.height} onChange={(e)=>setForm({...form, height: e.target.value})} />
                </div>
                <div className="col-span-2 bg-muted/40 p-2 rounded flex justify-between items-center px-4 mt-1">
                   <span className="text-sm font-semibold text-muted-foreground">Computed BMI:</span>
                   <Badge variant="outline" className="text-md">{calculateBMI()}</Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm bg-card">
              <CardHeader className="py-3 px-4 bg-muted/30 border-b border-border flex flex-row items-center gap-2">
                <Brain className="w-4 h-4 text-accent" />
                <CardTitle className="text-sm font-bold">Metabolic & Pain</CardTitle>
              </CardHeader>
              <CardContent className="p-4 grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 font-semibold mb-1 block">Blood Sugar</label>
                  <div className="relative">
                    <Droplets className="w-4 h-4 text-rose-500 absolute left-3 top-3" />
                    <Input type="number" className="pl-9" placeholder="mg/dL" value={form.sugar} onChange={(e)=>setForm({...form, sugar: e.target.value})} />
                  </div>
                </div>
                <div>
                   <label className="text-xs text-gray-500 font-semibold mb-1 block">Pain Scale (0-10)</label>
                   <Input type="number" min="0" max="10" placeholder="0 = None" value={form.pain_score} onChange={(e)=>setForm({...form, pain_score: e.target.value})} />
                </div>
              </CardContent>
            </Card>

          </div>

          <Button 
            className="w-full h-14 text-lg font-bold shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 text-white transition-all rounded-xl"
            onClick={handleAddVitals}
          >
            <ClipboardList className="w-5 h-5 mr-2" /> Save Clinical Record to Database
          </Button>

        </div>

        {/* RIGHT COLUMN: Recent Report / Timeline */}
        <div className="lg:col-span-4">
          <Card className="h-full border-0 shadow-sm bg-card">
            <CardHeader className="bg-muted/20 border-b border-border pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-muted-foreground" /> Patient History Log
              </CardTitle>
              <CardDescription>
                {selectedPatientDetails ? `Showing recent vitals for ${selectedPatientDetails.name}` : "Search a patient to load their clinical history."}
              </CardDescription>
            </CardHeader>

            <CardContent className="p-0 max-h-[800px] overflow-y-auto">
              {vitals.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
                  <Activity className="w-12 h-12 mb-3 opacity-20" />
                  <p>No vital records found for this patient context.</p>
                </div>
              ) : (
                <div className="divide-y">
                  {vitals.map((v:any, idx) => (
                    <div key={v.id} className="p-4 hover:bg-muted/50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-bold text-sm text-foreground">{v.patient_name}</p>
                          <p className="text-xs font-semibold text-muted-foreground">Dr. {v.doctor || "Unassigned"} • {v.department || "Dept"}</p>
                        </div>
                        <Badge variant="secondary" className="text-[10px] bg-muted/30">
                          {new Date(v.recorded_at).toLocaleDateString()} {new Date(v.recorded_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </Badge>
                      </div>

                      <div className="bg-muted/30 border border-border rounded-xl p-3 grid grid-cols-2 gap-y-2 gap-x-1 text-xs mt-3">
                        <div className="flex justify-between border-b border-border/50 pb-1">
                          <span className="text-muted-foreground font-semibold">BP</span>
                          <span className="font-bold text-destructive">{v.bp_systolic}/{v.bp_diastolic} <span className="text-[9px] text-muted-foreground font-normal">mmHg</span></span>
                        </div>
                        <div className="flex justify-between border-b border-border/50 pb-1">
                          <span className="text-muted-foreground font-semibold">HR</span>
                          <span className="font-bold">{v.heart_rate} <span className="text-[9px] text-muted-foreground font-normal">bpm</span></span>
                        </div>
                        <div className="flex justify-between border-b border-border/50 pb-1">
                          <span className="text-muted-foreground font-semibold">SpO2</span>
                          <span className="font-bold text-primary">{v.oxygen}%</span>
                        </div>
                        <div className="flex justify-between border-b border-border/50 pb-1">
                          <span className="text-muted-foreground font-semibold">Temp</span>
                          <span className="font-bold text-warning">{v.temperature}°</span>
                        </div>
                        <div className="flex justify-between border-b border-border/50 pb-1">
                          <span className="text-muted-foreground font-semibold">Resp Rate</span>
                          <span className="font-bold">{v.respiratory_rate}</span>
                        </div>
                        <div className="flex justify-between border-b border-border/50 pb-1">
                          <span className="text-muted-foreground font-semibold">Pain</span>
                          <span className="font-bold text-accent">{v.pain_score}/10</span>
                        </div>
                        <div className="flex justify-between col-span-2 pt-1 border-t border-dashed border-border/50 mt-1">
                          <span className="text-muted-foreground font-semibold">Sugar/W/H</span>
                          <span className="font-bold opacity-80">{v.sugar} / {v.weight}kg / {v.height}cm</span>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>

    </div>
  );
}