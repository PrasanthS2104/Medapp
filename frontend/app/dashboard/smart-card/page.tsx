// "use client";

// import { useState, useEffect, Suspense } from "react";
// import { useSearchParams } from "next/navigation";
// import {
//   Card, CardContent, CardHeader, CardTitle
// } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
// import { Avatar, AvatarFallback } from "@/components/ui/avatar";
// import {
//   Tabs, TabsContent, TabsList, TabsTrigger
// } from "@/components/ui/tabs";
// import {
//   Select, SelectContent, SelectItem, SelectTrigger, SelectValue
// } from "@/components/ui/select";

// import {
//   QrCode, Download, Printer, RefreshCw,
//   User, Shield, Phone, Heart,
//   AlertTriangle, CheckCircle, Scan, CreditCard
// } from "lucide-react";

// function SmartCardContent() {

//   const [patients, setPatients] = useState<any[]>([]);
//   const [selectedPatient, setSelectedPatient] = useState("");
//   const [scanMode, setScanMode] = useState<"patient" | "staff">("patient");

//   useEffect(() => {
//     fetchPatients();
//   }, []);

//   const fetchPatients = async () => {
//     try {
//       const res = await fetch("http://127.0.0.1:8000/api/patients/");
//       const data = await res.json();

//       setPatients(data);

//       if (data.length > 0) {
//         setSelectedPatient(data[0].patient_id);
//       }

//     } catch (err) {
//       console.log(err);
//     }
//   };

//   const patient = patients.find(p => p.patient_id === selectedPatient);

//   if (!patient) return <p>Loading...</p>;

//   return (
//     <div className="space-y-6">

//       {/* HEADER */}
//       <div className="flex justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold">Smart Patient Card</h1>
//           <p className="text-muted-foreground">Real patient data from backend</p>
//         </div>

//         <Select value={selectedPatient} onValueChange={setSelectedPatient}>
//           <SelectTrigger className="w-[250px]">
//             <SelectValue />
//           </SelectTrigger>

//           <SelectContent>
//             {patients.map((p) => (
//               <SelectItem key={p.patient_id} value={p.patient_id}>
//                 {p.name} ({p.patient_id})
//               </SelectItem>
//             ))}
//           </SelectContent>
//         </Select>
//       </div>

//       <div className="grid lg:grid-cols-2 gap-6">

//         {/* CARD */}
//         <Card>
//           <CardHeader>
//             <CardTitle>Smart Card Preview</CardTitle>
//           </CardHeader>

//           <CardContent>

//             <div className="relative w-full h-[200px] rounded-xl bg-gradient-to-r from-blue-500 to-green-500 text-white p-6">

//               <h2 className="font-bold text-lg">MedFlow Pro</h2>

//               <div className="mt-4">
//                 <p className="text-sm">Patient Name</p>
//                 <p className="text-xl font-bold">{patient.name}</p>
//               </div>

//               <div className="flex gap-6 mt-3 text-sm">
//                 <div>
//                   <p>ID</p>
//                   <p>{patient.patient_id}</p>
//                 </div>

//                 <div>
//                   <p>Blood</p>
//                   <p>{patient.blood_type || "N/A"}</p>
//                 </div>

//                 <div>
//                   <p>Age</p>
//                   <p>{patient.age}</p>
//                 </div>
//               </div>

//               {/* QR */}
//               {patient.qr_image && (
//                 <img
//                   src={patient.qr_image}
//                   className="absolute right-4 bottom-4 w-16"
//                 />
//               )}

//             </div>

//             <div className="flex gap-2 mt-4">
//               <Button className="flex-1"><Download className="h-4 w-4" /> Download</Button>
//               <Button className="flex-1"><Printer className="h-4 w-4" /> Print</Button>
//             </div>

//           </CardContent>
//         </Card>

//         {/* QR SECTION */}
//         <Card>
//           <CardHeader>
//             <CardTitle>QR System</CardTitle>
//           </CardHeader>

//           <CardContent>
//             <Tabs value={scanMode} onValueChange={(v:any)=>setScanMode(v)}>

//               <TabsList className="grid grid-cols-2">
//                 <TabsTrigger value="patient">Patient QR</TabsTrigger>
//                 <TabsTrigger value="staff">Staff QR</TabsTrigger>
//               </TabsList>

//               <TabsContent value="patient">
//                 <div className="text-center mt-6">

//                   {patient.qr_image && (
//                     <img src={patient.qr_image} className="mx-auto w-40" />
//                   )}

//                   <p className="mt-4">Scan for patient details</p>
//                 </div>
//               </TabsContent>

//               <TabsContent value="staff">
//                 <p className="text-center mt-6">Staff QR (future)</p>
//               </TabsContent>

//             </Tabs>
//           </CardContent>
//         </Card>

//       </div>

//       {/* PATIENT DETAILS */}
//       <Card>
//         <CardHeader>
//           <CardTitle>Patient Information</CardTitle>
//         </CardHeader>

//         <CardContent>

//           <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">

//             <div>
//               <p className="text-sm text-muted-foreground">Phone</p>
//               <p>{patient.phone || "N/A"}</p>
//             </div>

//             <div>
//               <p className="text-sm text-muted-foreground">Email</p>
//               <p>{patient.email || "N/A"}</p>
//             </div>

//             <div>
//               <p className="text-sm text-muted-foreground">Allergies</p>
//               <p>{patient.allergies || "None"}</p>
//             </div>

//             <div>
//               <p className="text-sm text-muted-foreground">Emergency</p>
//               <p>{patient.emergency_contact_name}</p>
//               <p>{patient.emergency_contact_phone}</p>
//             </div>

//           </div>

//         </CardContent>
//       </Card>

//     </div>
//   );
// }

// export default function SmartCardPage() {
//   return (
//     <Suspense fallback={<div>Loading...</div>}>
//       <SmartCardContent />
//     </Suspense>
//   );
// }


"use client";

import { useState, useEffect, Suspense, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, Printer, Shield, Activity, Share2, Scan, Info, Phone, Heart, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import html2canvas from "html2canvas";

function SmartCardContent() {
  const [patients, setPatients] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [scanMode, setScanMode] = useState<"patient" | "staff">("patient");
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => { fetchPatients() }, []);

  const fetchPatients = async () => {
    try {
      const res = await fetch("/api/patients/");
      const data = await res.json();
      setPatients(data);
      if (data.length > 0) {
        setSearchQuery(data[0].patient_id);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const patient = patients.find(p => 
    p.patient_id.toLowerCase() === searchQuery.toLowerCase().trim() || 
    (p.phone && p.phone === searchQuery.trim())
  );

  const handleDownload = async () => {
    if (!cardRef.current) return;
    try {
      const canvas = await html2canvas(cardRef.current, { 
        scale: 3,
        backgroundColor: null,
        useCORS: true 
      });
      const link = document.createElement("a");
      link.download = `MedFlow-Pass-${patient?.patient_id}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (err) {
      console.error(err);
    }
  };

  if (patients.length === 0) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center space-y-4">
         <Activity className="h-12 w-12 text-primary animate-pulse mx-auto opacity-20" />
         <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground animate-pulse">Initializing Secure Protocol...</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 page-fade-in">

      {/* HEADER */}
      <div className="flex justify-between items-end flex-wrap gap-6 py-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 rounded-lg bg-primary/20 border border-primary/30">
               <Shield className="h-4 w-4 text-primary" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-[0.3em] text-primary">Identity System v2.0</span>
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-foreground italic uppercase">Smart Patient Pass</h1>
          <p className="text-xs text-muted-foreground font-medium max-w-md">Cryptographic identity verification for secure healthcare access and emergency synchronization.</p>
        </div>
        
        <div className="flex flex-col gap-3">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest text-right px-1">Active Directory</p>
          <div className="flex items-center gap-3 bg-card/60 border border-white/5 p-1.5 rounded-2xl backdrop-blur-xl">
            <Input 
              className="w-[180px] bg-transparent border-0 focus-visible:ring-0 text-xs font-bold"
              placeholder="QUICK SEARCH..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div className="h-6 w-px bg-white/10 mx-1" />
            <Select value={patient?.patient_id || "none"} onValueChange={(val) => val !== "none" && setSearchQuery(val)}>
              <SelectTrigger className="w-[220px] bg-transparent border-0 font-bold text-xs uppercase tracking-tighter h-10">
                <SelectValue placeholder="BATCH SELECT" />
              </SelectTrigger>
              <SelectContent className="bg-popover/90 backdrop-blur-xl border-white/10">
                <SelectItem value="none" className="italic opacity-50">Filter Results...</SelectItem>
                {patients.map((p) => (
                  <SelectItem key={p.patient_id} value={p.patient_id} className="font-bold text-[10px]">
                    {p.name.toUpperCase()} [{p.patient_id}]
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {!patient ? (
        <div className="flex flex-col items-center justify-center h-[500px] border-2 border-dashed border-white/5 rounded-[40px] bg-card/20 group">
          <div className="p-10 rounded-full bg-white/5 border border-white/5 group-hover:scale-110 transition-transform duration-500">
             <Scan className="h-16 w-16 text-muted-foreground/20" />
          </div>
          <p className="mt-8 text-[11px] font-bold text-muted-foreground uppercase tracking-[0.4em]">Ready for Verification Signal</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-10">

          {/* LEFT: HOLOGRAPHIC CARD PREVIEW */}
          <div className="lg:col-span-5 space-y-8">
            <div className="flex items-center justify-between px-2">
               <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center gap-2">
                  <Activity className="h-3 w-3 text-primary" /> Visual Identity Token
               </h3>
               <div className="flex items-center gap-1.5 text-success">
                  <div className="h-1.5 w-1.5 rounded-full bg-success animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                  <span className="text-[9px] font-bold uppercase tracking-widest">Authorized</span>
               </div>
            </div>

            <div className="group relative" ref={cardRef}>
              {/* Premium Holographic Card */}
              <div className="relative w-full rounded-[35px] overflow-hidden aspect-[1.6/1] shadow-2xl glass-card transition-all duration-500 group-hover:scale-[1.02] group-hover:-rotate-1"
                style={{
                  background: "linear-gradient(135deg, rgba(30, 41, 59, 0.95) 0%, rgba(15, 23, 42, 0.98) 100%)",
                }}>
                
                {/* Holographic shimmer layer */}
                <div className="absolute inset-0 shimmer mix-blend-overlay opacity-30" />
                <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-primary/10 to-transparent" />
                
                {/* Micro-Noise/Grain Texture overlay */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay" />

                <div className="relative h-full p-8 flex flex-col justify-between">
                   {/* Card Top */}
                   <div className="flex justify-between items-start">
                      <div className="space-y-1">
                         <div className="flex items-center gap-2">
                           <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                              <Shield className="h-5 w-5 text-white" />
                           </div>
                           <span className="font-black text-sm tracking-tighter text-white uppercase italic">MedFlow<span className="text-white/50 font-light">Pass</span></span>
                         </div>
                         <p className="text-[8px] text-white/40 uppercase font-bold tracking-[0.3em] pl-1">Biological Identity Protocol</p>
                      </div>
                      <div className="flex items-center gap-3">
                         <div className="h-10 w-10 flex items-center justify-center border border-white/10 rounded-xl bg-white/5 backdrop-blur-sm">
                            <Activity className="h-5 w-5 text-emerald-400" />
                         </div>
                         <div className="h-10 w-14 border border-white/10 rounded-xl bg-white/5 backdrop-blur-sm relative overflow-hidden">
                            {/* Chip aesthetic */}
                            <div className="absolute inset-3 border border-amber-500/30 rounded-sm" />
                            <div className="absolute inset-x-0 top-5 h-[1px] bg-amber-500/20" />
                            <div className="absolute inset-y-0 left-7 w-[1px] bg-amber-500/20" />
                         </div>
                      </div>
                   </div>

                   {/* Card Body */}
                   <div className="space-y-1">
                      <p className="text-[9px] text-white/40 uppercase font-black tracking-widest pl-1">Pass-Holder</p>
                      <h2 className="text-3xl font-black text-white tracking-tighter uppercase leading-none truncate">
                        {patient.name}
                      </h2>
                   </div>

                   {/* Card Bottom */}
                   <div className="flex justify-between items-end border-t border-white/5 pt-6">
                      <div className="flex gap-8">
                         <div>
                            <p className="text-[8px] text-white/40 font-black uppercase tracking-widest mb-1">Verification ID</p>
                            <p className="text-xs font-mono font-bold text-white tracking-widest">{patient.patient_id}</p>
                         </div>
                         <div>
                            <p className="text-[8px] text-white/40 font-black uppercase tracking-widest mb-1">Blood Sector</p>
                            <p className="text-xs font-bold text-rose-400 tracking-widest">{patient.blood_type || "N/A"}</p>
                         </div>
                      </div>
                      
                      {/* Integrated QR (Subtle) */}
                      {patient.qr_image && (
                        <div className="p-1.5 bg-white rounded-lg shadow-xl translate-y-2">
                           <img src={patient.qr_image} className="w-12 h-12 grayscale contrast-125" />
                        </div>
                      )}
                   </div>
                </div>

                {/* Glass Light Reflection */}
                <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-white/10 to-transparent rotate-45 pointer-events-none" />
              </div>
              
              {/* Shadow reflection */}
              <div className="absolute -bottom-6 inset-x-12 h-4 blur-2xl bg-black/40 rounded-full" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Button onClick={handleDownload} className="h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest shadow-xl shadow-primary/20 gap-2 border-t border-white/10">
                <Download className="h-4 w-4" /> Download PNG
              </Button>
              <Button variant="outline" className="h-14 rounded-2xl border-white/10 bg-white/5 hover:bg-white/10 font-black uppercase tracking-widest text-foreground gap-2">
                <Printer className="h-4 w-4" /> Hard Copy
              </Button>
            </div>
          </div>

          {/* RIGHT: SYSTEM CONTEXT */}
          <div className="lg:col-span-7 space-y-10">
             
             {/* QR PROTOCOL SECTION */}
             <Card className="border-0 bg-transparent">
                <CardHeader className="p-0 mb-6">
                   <div className="flex items-center gap-2">
                      <div className="w-1 h-4 bg-primary rounded-full" />
                      <CardTitle className="text-sm uppercase font-black tracking-widest">Diagnostic QR Protocol</CardTitle>
                   </div>
                </CardHeader>
                <CardContent className="p-0">
                   <div className="grid md:grid-cols-2 gap-8">
                      <div className="relative group">
                         {/* Scanner Viz */}
                         <div className="relative aspect-square rounded-3xl overflow-hidden border border-white/5 bg-white/5 backdrop-blur-sm flex items-center justify-center p-8 group-hover:border-primary/20 transition-colors duration-500">
                            {patient.qr_image && (
                               <div className="relative p-6 bg-white rounded-2xl shadow-inner group-hover:scale-105 transition-transform duration-500">
                                  <img src={patient.qr_image} className="w-48 h-48" />
                                  {/* Scanning Beam Animation */}
                                  <div className="absolute inset-x-0 h-0.5 bg-primary shadow-[0_0_15px_rgba(37,99,235,1)] animate-[scan_2s_infinite_ease-in-out] z-20 pointer-events-none" />
                               </div>
                            )}
                            
                            {/* Decorative corners */}
                            <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-primary/30 rounded-tl-lg" />
                            <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-primary/30 rounded-tr-lg" />
                            <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-primary/30 rounded-bl-lg" />
                            <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-primary/30 rounded-br-lg" />
                         </div>
                      </div>

                      <div className="flex flex-col justify-center gap-6">
                         <div className="space-y-4">
                            <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                               <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                                  <Share2 className="h-4 w-4" />
                                </div>
                                <div>
                                   <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Universal Linking</p>
                                   <p className="text-xs font-bold text-foreground">Secure One-Tap Sharing</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                               <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                                  <Scan className="h-4 w-4" />
                                </div>
                                <div>
                                   <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Dynamic Sync</p>
                                   <p className="text-xs font-bold text-foreground">Instant Backend Validation</p>
                                </div>
                            </div>
                         </div>

                         <div className="p-5 rounded-2xl bg-primary/5 border border-primary/10">
                            <h4 className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary mb-3">
                               <Info className="h-3 w-3" /> Staff Access Instructions
                            </h4>
                            <p className="text-[11px] text-muted-foreground leading-relaxed font-medium">
                               Scan this token with any MedFlow authorized device to instantly pull patient records from the cryptographic registry. No authentication required for rapid triage view.
                            </p>
                         </div>
                      </div>
                   </div>
                </CardContent>
             </Card>

             {/* PATIENT CLASSIFICATION DETAILS */}
             <Card className="border-0 bg-transparent">
                <CardHeader className="p-0 mb-6">
                   <div className="flex items-center gap-2">
                      <div className="w-1 h-4 bg-emerald-500 rounded-full" />
                      <CardTitle className="text-sm uppercase font-black tracking-widest">Biological Classifications</CardTitle>
                   </div>
                </CardHeader>
                <CardContent className="p-0">
                   <div className="grid sm:grid-cols-2 gap-4">
                      <div className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                         <div className="flex justify-between items-start mb-4">
                            <div className="p-2.5 rounded-xl bg-muted/20 text-blue-400">
                               <Phone className="h-4 w-4" />
                            </div>
                            <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50">Primary</span>
                         </div>
                         <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Contact Line</p>
                         <p className="text-sm font-black text-foreground">{patient.phone || "UNVERIFIED"}</p>
                      </div>

                      <div className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                         <div className="flex justify-between items-start mb-4">
                            <div className="p-2.5 rounded-xl bg-orange-500/10 text-orange-400">
                               <Heart className="h-4 w-4" />
                            </div>
                            <span className="text-[9px] font-black uppercase tracking-widest text-muted-foreground/50">Critical</span>
                         </div>
                         <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Emergency Protocol</p>
                         <p className="text-sm font-black text-foreground">{patient.emergency_contact_name || "N/A"}</p>
                         <p className="text-[10px] font-bold text-muted-foreground mt-1">{patient.emergency_contact_phone}</p>
                      </div>

                      <div className="p-5 rounded-2xl bg-white/5 border border-white/5 sm:col-span-2">
                         <div className="flex items-center justify-between">
                            <div>
                               <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Allergy Sensitivity Registry</p>
                               <div className="flex items-center gap-3">
                                  <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${patient.allergies ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                                     {patient.allergies ? 'High Risk' : 'Clearance'}
                                  </div>
                                  <p className="text-sm font-bold text-foreground">{patient.allergies || "No identified reactions recorded in local database"}</p>
                               </div>
                            </div>
                         </div>
                      </div>
                   </div>
                </CardContent>
             </Card>

          </div>
        </div>
      )}
    </div>
  );
}

export default function SmartCardPage() {
  return (
    <div className="min-h-screen">
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-[400px]">
           <Loader2 className="h-8 w-8 animate-spin text-primary opacity-50" />
        </div>
      }>
        <SmartCardContent />
      </Suspense>
    </div>
  );
}