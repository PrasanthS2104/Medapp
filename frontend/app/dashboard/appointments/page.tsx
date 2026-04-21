"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);

  const [filteredDoctors, setFilteredDoctors] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  const [form, setForm] = useState({
    patient: "",
    doctor: "",
    department: "",
    date: "",
  });

  useEffect(() => {
    fetchAppointments();
    fetchPatients();
    fetchDepartments();
    fetchDoctors();
  }, []);

  // ───────── FETCH FUNCTIONS ─────────
  const fetchAppointments = async () => {
    const res = await fetch("/api/appointments/");
    const data = await res.json();
    const sorted = data.sort(
      (a: any, b: any) =>
        new Date(a.date).getTime() - new Date(b.date).getTime(),
    );

    setAppointments(sorted);
    setLoading(false);
  };

  const fetchPatients = async () => {
    const res = await fetch("/api/patients/");
    const data = await res.json();
    setPatients(data);
  };

  const fetchDepartments = async () => {
    const res = await fetch("/api/departments/");
    const data = await res.json();
    setDepartments(data);
  };

  const fetchDoctors = async () => {
    const res = await fetch("/api/doctors/");
    const data = await res.json();
    setDoctors(data);
  };

  // ───────── FILTER DOCTORS BASED ON DEPARTMENT ─────────
  const handleDepartmentChange = (deptName: string) => {
    setForm({ ...form, department: deptName, doctor: "" });

    const filtered = doctors.filter((d: any) => d.specialization === deptName);

    setFilteredDoctors(filtered);
  };

  // ───────── CREATE APPOINTMENT ─────────
  const handleAddAppointment = async () => {
    try {
      if (!form.patient || !form.department || !form.date) {
        alert("Fill all required fields");
        return;
      }

      const res = await fetch("/api/appointments/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          patient_id: form.patient,
          department: form.department,
          date: form.date,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Error");
        return;
      }

      alert(`Assigned Doctor: ${data.doctor}`);

      setOpen(false);
      fetchAppointments();
    } catch (err) {
      console.log(err);
      alert("Server error");
    }
  };

  // Date Filtering Logic
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const appointmentsByDate = appointments.filter((a: any) => {
    const apptDay = new Date(a.date);
    apptDay.setHours(0, 0, 0, 0);
    
    if (dateFilter === "today" && apptDay.getTime() !== today.getTime()) return false;
    if (dateFilter === "upcoming" && apptDay.getTime() < tomorrow.getTime()) return false;
    if (dateFilter === "past" && apptDay.getTime() >= today.getTime()) return false;
    
    return true;
  });

  const stats = {
    all: appointmentsByDate.length,
    scheduled: appointmentsByDate.filter((a: any) => a.status === "scheduled").length,
    checkedIn: appointmentsByDate.filter((a: any) => a.status === "checked-in").length,
    inProgress: appointmentsByDate.filter((a: any) => a.status === "in-progress").length,
    completed: appointmentsByDate.filter((a: any) => a.status === "completed").length,
    cancelled: appointmentsByDate.filter((a: any) => a.status === "cancelled").length,
  };

  const filteredAppointments = filterStatus === "all" 
    ? appointmentsByDate 
    : appointmentsByDate.filter((a: any) => a.status === filterStatus);

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-start md:items-center flex-col md:flex-row gap-4 py-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Appointments</h1>
          <div className="flex items-center gap-2 mt-3">
             <Button variant={dateFilter === "all" ? "default" : "outline"} onClick={() => setDateFilter("all")} size="sm" className="rounded-xl h-8 text-[10px] font-bold uppercase tracking-widest">History (All)</Button>
             <Button variant={dateFilter === "today" ? "default" : "outline"} onClick={() => setDateFilter("today")} size="sm" className="rounded-xl h-8 text-[10px] font-bold uppercase tracking-widest">Today</Button>
             <Button variant={dateFilter === "upcoming" ? "default" : "outline"} onClick={() => setDateFilter("upcoming")} size="sm" className="rounded-xl h-8 text-[10px] font-bold uppercase tracking-widest">Upcoming</Button>
             <Button variant={dateFilter === "past" ? "default" : "outline"} onClick={() => setDateFilter("past")} size="sm" className="rounded-xl h-8 text-[10px] font-bold uppercase tracking-widest">Past Only</Button>
          </div>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-white font-bold rounded-xl px-6 h-11">Add Appointment</Button>
          </DialogTrigger>
 
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold tracking-tight">Create Appointment</DialogTitle>
            </DialogHeader>
 
            <div className="space-y-4 mt-4">
              {/* PATIENT SELECTION */}
              <div className="space-y-3 p-4 bg-muted/20 rounded-xl border border-border">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">1. Select from List</label>
                  <select
                    className="w-full border border-border p-2.5 rounded-lg bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                    value={form.patient}
                    onChange={(e) => setForm({ ...form, patient: e.target.value })}
                  >
                    <option value="">-- Choose Patient --</option>
                    {patients.map((p) => (
                      <option key={p.patient_id} value={p.patient_id}>
                        {p.name} ({p.patient_id})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="flex items-center gap-2">
                  <hr className="flex-1 border-border/50" />
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">OR</span>
                  <hr className="flex-1 border-border/50" />
                </div>
 
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">2. Enter / Scan Patient ID</label>
                  <Input
                    type="text"
                    placeholder="E.g., P123456"
                    value={form.patient}
                    onChange={(e) => setForm({ ...form, patient: e.target.value.toUpperCase() })}
                    className="bg-background border-border"
                  />
                  {form.patient && patients.find(p => p.patient_id === form.patient) ? (
                    <p className="text-[10px] text-success font-bold mt-1 ml-1 uppercase tracking-tight">
                      ✓ Selected: {patients.find(p => p.patient_id === form.patient)?.name}
                    </p>
                  ) : form.patient && form.patient.length > 2 ? (
                    <p className="text-[10px] text-warning font-bold mt-1 ml-1 uppercase tracking-tight">
                      Awaiting System Sync...
                    </p>
                  ) : null}
                </div>
              </div>
 
              {/* DEPARTMENT */}
              <select
                className="w-full border border-border p-2.5 rounded-lg bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                value={form.department}
                onChange={(e) => handleDepartmentChange(e.target.value)}
              >
                <option value="">Select Department</option>
                {departments.map((d: any) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
 
              {/* DOCTOR AUTO FILTERED */}
              <select
                className="w-full border border-border p-2.5 rounded-lg bg-background text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                value={form.doctor}
                onChange={(e) => setForm({ ...form, doctor: e.target.value })}
              >
                <option value="">Auto Assigned / Select Doctor</option>
                {filteredDoctors.map((d: any) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
 
              {/* DATE */}
              <Input
                type="datetime-local"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="bg-background border-border"
              />
 
              <Button className="w-full h-11 bg-primary hover:bg-primary/90 text-white font-bold rounded-xl" onClick={handleAddAppointment}>
                Save Appointment
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* STATS & FILTERS */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        {[
          { label: "All", value: "all", count: stats.all },
          { label: "Scheduled", value: "scheduled", count: stats.scheduled },
          { label: "Checked-In", value: "checked-in", count: stats.checkedIn },
          { label: "In Progress", value: "in-progress", count: stats.inProgress },
          { label: "Completed", value: "completed", count: stats.completed },
          { label: "Cancelled", value: "cancelled", count: stats.cancelled },
        ].map((stat) => (
          <Card 
            key={stat.value} 
            className={`border-0 shadow-sm transition-all bg-card ${filterStatus === stat.value ? "ring-2 ring-primary shadow-lg scale-[1.02]" : "hover:bg-muted/30"}`}
            onClick={() => setFilterStatus(stat.value)}
          >
            <CardContent className="p-4 text-center">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</p>
              <h2 className="text-2xl font-bold mt-1 tracking-tight text-foreground">{stat.count}</h2>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* LIST */}
      <Card className="border-0 shadow-sm bg-card">
        <CardHeader className="border-b border-border pb-4">
          <CardTitle className="text-lg font-bold tracking-tight">All Appointments</CardTitle>
        </CardHeader>
 
        <CardContent className="pt-6">
          {loading ? (
            <p className="text-sm text-muted-foreground animate-pulse">Synchronizing records...</p>
          ) : (
            <div className="space-y-3">
              {filteredAppointments.length === 0 ? (
                <div className="py-20 text-center bg-muted/10 rounded-2xl border border-dashed border-border">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">No matching records found</p>
                </div>
              ) : (
                filteredAppointments.map((a: any) => (
                  <div key={a.id} className="flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl bg-muted/20 border border-transparent hover:border-primary/20 hover:bg-muted/40 transition-all gap-4">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold">
                            {a.patient_name.slice(0,1)}
                        </div>
                        <div>
                            <p className="font-bold text-sm tracking-tight text-foreground">{a.patient_name}</p>
                            <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Dr. {a.doctor} • {a.department}</p>
                        </div>
                    </div>
 
                    <div className="flex flex-col md:items-end gap-1">
                        <p className="text-xs font-medium text-foreground">
                            {new Date(a.date).toLocaleDateString('en-GB')} • {new Date(a.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                        <Badge variant="outline" className={`text-[8px] font-bold uppercase tracking-widest px-2 border-0 ${
                            a.status === 'scheduled' ? 'bg-primary/10 text-primary' :
                            a.status === 'checked-in' ? 'bg-success/10 text-success' :
                            a.status === 'in-progress' ? 'bg-warning/10 text-warning' :
                            a.status === 'completed' ? 'bg-muted text-muted-foreground' : 'bg-destructive/10 text-destructive'
                        }`}>
                            {a.status}
                        </Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
