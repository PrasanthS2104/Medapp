// "use client";

// import { useEffect, useState } from "react";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogTrigger,
// } from "@/components/ui/dialog";

// export default function PatientsPage() {
//   const [patients, setPatients] = useState<any[]>([]);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [loading, setLoading] = useState(true);

//   const [open, setOpen] = useState(false);
//   const [saving, setSaving] = useState(false);

//   const [form, setForm] = useState({
//     name: "",
//     age: "",
//     gender: "",
//     phone: "",
//     email: "",
//     blood_type: "",
//     allergies: "",
//     emergency_contact_name: "",
//     emergency_contact_phone: "",
//     emergency_contact_relationship: "",
//     insurance_id: "",
//   });

//   useEffect(() => {
//     fetchPatients();
//   }, []);

//   const fetchPatients = async () => {
//     try {
//       const res = await fetch("http://127.0.0.1:8000/api/patients/");
//       const data = await res.json();
//       setPatients(Array.isArray(data) ? data : []);
//     } catch (err) {
//       console.log(err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // 🔥 ADD PATIENT (FULL FIXED)
//   const handleAddPatient = async () => {
//     try {
//       if (!form.name || !form.age) {
//         alert("Name and Age are required");
//         return;
//       }

//       setSaving(true);

//       const res = await fetch("http://127.0.0.1:8000/api/patients/", {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           name: form.name,
//           age: Number(form.age),
//           gender: form.gender,
//           phone: form.phone,
//           email: form.email,
//           blood_type: form.blood_type,
//           allergies: form.allergies,
//           emergency_contact_name: form.emergency_contact_name,
//           emergency_contact_phone: form.emergency_contact_phone,
//           emergency_contact_relationship:
//             form.emergency_contact_relationship,
//           insurance_id: form.insurance_id,
//         }),
//       });

//       const data = await res.json();

//       if (!res.ok) {
//         alert(data.error || "Failed to create patient");
//         return;
//       }

//       alert("Patient added successfully 🎉");

//       setOpen(false);

//       // 🔥 RESET FULL FORM
//       setForm({
//         name: "",
//         age: "",
//         gender: "",
//         phone: "",
//         email: "",
//         blood_type: "",
//         allergies: "",
//         emergency_contact_name: "",
//         emergency_contact_phone: "",
//         emergency_contact_relationship: "",
//         insurance_id: "",
//       });

//       fetchPatients();
//     } catch (err) {
//       console.log(err);
//       alert("Server error");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const filteredPatients = patients.filter(
//     (p: any) =>
//       (p.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
//       (p.patient_id || "").toLowerCase().includes(searchQuery.toLowerCase())
//   );

//   return (
//     <div className="space-y-6">
//       {/* HEADER */}
//       <div className="flex justify-between items-center">
//         <h1 className="text-2xl font-bold">Patient Portal</h1>

//         <Dialog open={open} onOpenChange={setOpen}>
//           <DialogTrigger asChild>
//             <Button>Add Patient</Button>
//           </DialogTrigger>

//           <DialogContent className="max-h-[90vh] overflow-y-auto">
//             <DialogHeader>
//               <DialogTitle>Add New Patient</DialogTitle>
//             </DialogHeader>

//             <div className="space-y-4">
//               <Input
//                 placeholder="Name"
//                 value={form.name}
//                 onChange={(e) =>
//                   setForm({ ...form, name: e.target.value })
//                 }
//               />

//               <Input
//                 placeholder="Age"
//                 type="number"
//                 value={form.age}
//                 onChange={(e) =>
//                   setForm({ ...form, age: e.target.value })
//                 }
//               />

//               <select
//                 className="w-full border rounded p-2 bg-transparent"
//                 value={form.gender}
//                 onChange={(e) =>
//                   setForm({ ...form, gender: e.target.value })
//                 }
//               >
//                 <option value="">Select Gender</option>
//                 <option value="male">Male</option>
//                 <option value="female">Female</option>
//                 <option value="other">Other</option>
//               </select>

//               <Input
//                 placeholder="Phone"
//                 value={form.phone}
//                 onChange={(e) =>
//                   setForm({ ...form, phone: e.target.value })
//                 }
//               />

//               <Input
//                 placeholder="Email"
//                 value={form.email}
//                 onChange={(e) =>
//                   setForm({ ...form, email: e.target.value })
//                 }
//               />

//               <Input
//                 placeholder="Blood Type"
//                 value={form.blood_type}
//                 onChange={(e) =>
//                   setForm({ ...form, blood_type: e.target.value })
//                 }
//               />

//               <Input
//                 placeholder="Allergies"
//                 value={form.allergies}
//                 onChange={(e) =>
//                   setForm({ ...form, allergies: e.target.value })
//                 }
//               />

//               <Input
//                 placeholder="Emergency Contact Name"
//                 value={form.emergency_contact_name}
//                 onChange={(e) =>
//                   setForm({
//                     ...form,
//                     emergency_contact_name: e.target.value,
//                   })
//                 }
//               />

//               <Input
//                 placeholder="Emergency Contact Phone"
//                 value={form.emergency_contact_phone}
//                 onChange={(e) =>
//                   setForm({
//                     ...form,
//                     emergency_contact_phone: e.target.value,
//                   })
//                 }
//               />

//               <Input
//                 placeholder="Relationship"
//                 value={form.emergency_contact_relationship}
//                 onChange={(e) =>
//                   setForm({
//                     ...form,
//                     emergency_contact_relationship: e.target.value,
//                   })
//                 }
//               />

//               <Input
//                 placeholder="Insurance ID"
//                 value={form.insurance_id}
//                 onChange={(e) =>
//                   setForm({
//                     ...form,
//                     insurance_id: e.target.value,
//                   })
//                 }
//               />

//               <Button
//                 className="w-full"
//                 onClick={handleAddPatient}
//                 disabled={saving}
//               >
//                 {saving ? "Saving..." : "Save Patient"}
//               </Button>
//             </div>
//           </DialogContent>
//         </Dialog>
//       </div>

//       {/* PATIENT LIST */}
//       <Card>
//         <CardHeader>
//           <CardTitle>Patients</CardTitle>

//           <Input
//             placeholder="Search..."
//             value={searchQuery}
//             onChange={(e) => setSearchQuery(e.target.value)}
//           />
//         </CardHeader>

//         <CardContent>
//           {loading ? (
//             <p>Loading...</p>
//           ) : filteredPatients.length === 0 ? (
//             <p>No patients found</p>
//           ) : (
//             <div className="space-y-4">
//               {filteredPatients.map((p: any) => (
//                 <div
//                   key={p.patient_id}
//                   className="flex gap-4 items-center border p-3 rounded"
//                 >
//                   {p.qr_image && (
//                     <img src={p.qr_image} width={60} />
//                   )}

//                   <div>
//                     <p className="font-bold">{p.name}</p>
//                     <p>ID: {p.patient_id}</p>
//                     <p>Age: {p.age}</p>
//                     <p>Blood: {p.blood_type || "N/A"}</p>
//                     <p>Phone: {p.phone || "N/A"}</p>
//                   </div>
//                 </div>
//               ))}
//             </div>
//           )}
//         </CardContent>
//       </Card>
//     </div>
//   );
// }
"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Search, User } from "lucide-react";

export default function PatientsPage() {
  const [patients, setPatients] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "", age: "", gender: "", phone: "", email: "",
    blood_type: "", allergies: "", emergency_contact_name: "",
    emergency_contact_phone: "", emergency_contact_relationship: "",
    insurance_id: "",
  });

  useEffect(() => { fetchPatients() }, []);

  const fetchPatients = async () => {
    try {
      const res = await fetch("/api/patients/");
      const data = await res.json();
      setPatients(Array.isArray(data) ? data : []);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPatient = async () => {
    if (!form.name || !form.age) { alert("Name and Age are required"); return; }
    try {
      setSaving(true);
      const res = await fetch("/api/patients/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name, age: Number(form.age), gender: form.gender,
          phone: form.phone, email: form.email, blood_type: form.blood_type,
          allergies: form.allergies, emergency_contact_name: form.emergency_contact_name,
          emergency_contact_phone: form.emergency_contact_phone,
          emergency_contact_relationship: form.emergency_contact_relationship,
          insurance_id: form.insurance_id,
        }),
      });
      const data = await res.json();
      if (!res.ok) { 
        alert(data.error || "Failed to create patient: " + (data.detail || "Server logic error")); 
        return; 
      }
      alert("Patient added successfully 🎉" + (form.allergies.toLowerCase().includes('emergency') ? " [AUTO-TRIAGED]" : ""));
      setOpen(false);
      setForm({
        name: "", age: "", gender: "", phone: "", email: "",
        blood_type: "", allergies: "", emergency_contact_name: "",
        emergency_contact_phone: "", emergency_contact_relationship: "",
        insurance_id: "",
      });
      fetchPatients();
    } catch (err) {
      console.log(err);
      alert("Server error");
    } finally {
      setSaving(false);
    }
  };

  // ✅ Search by name OR patient_id OR phone
  const filteredPatients = patients.filter((p: any) => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return true
    return (
      (p.name || "").toLowerCase().includes(q) ||
      (p.patient_id || "").toLowerCase().includes(q) ||
      (p.phone || "").toLowerCase().includes(q) ||
      (p.email || "").toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Patient Portal</h1>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>Add Patient</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Patient</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input placeholder="Name *" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input placeholder="Age *" type="number" value={form.age}
                onChange={(e) => setForm({ ...form, age: e.target.value })} />
              <select className="w-full border rounded p-2 bg-transparent"
                value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              <Input placeholder="Phone" value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <Input placeholder="Email" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <Input placeholder="Blood Type (e.g. O+)" value={form.blood_type}
                onChange={(e) => setForm({ ...form, blood_type: e.target.value })} />
              <Input placeholder="Issue" value={form.allergies}
                onChange={(e) => setForm({ ...form, allergies: e.target.value })} />
              <Input placeholder="Emergency Contact Name" value={form.emergency_contact_name}
                onChange={(e) => setForm({ ...form, emergency_contact_name: e.target.value })} />
              <Input placeholder="Emergency Contact Phone" value={form.emergency_contact_phone}
                onChange={(e) => setForm({ ...form, emergency_contact_phone: e.target.value })} />
              <Input placeholder="Relationship" value={form.emergency_contact_relationship}
                onChange={(e) => setForm({ ...form, emergency_contact_relationship: e.target.value })} />
              <Input placeholder="Insurance ID" value={form.insurance_id}
                onChange={(e) => setForm({ ...form, insurance_id: e.target.value })} />
              <Button className="w-full" onClick={handleAddPatient} disabled={saving}>
                {saving ? "Saving..." : "Save Patient"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Patients ({filteredPatients.length})</CardTitle>

          {/* ✅ Search bar with icon */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, ID, phone or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>

        <CardContent>
          {loading ? (
            <p className="text-muted-foreground text-sm">Loading...</p>
          ) : filteredPatients.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <User className="h-10 w-10 mx-auto mb-2 opacity-30" />
              <p>No patients found</p>
              {searchQuery && (
                <p className="text-xs mt-1">Try searching by name or patient ID like "P001A2"</p>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPatients.map((p: any) => (
                <div key={p.patient_id}
                  className="flex gap-4 items-center border p-4 rounded-xl hover:bg-muted/30 transition-colors">
                  {p.qr_image && <img src={p.qr_image} width={60} className="rounded" />}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-bold">{p.name}</p>
                      {p.blood_type && (
                        <Badge variant="outline">{p.blood_type}</Badge>
                      )}
                      {p.gender && (
                        <Badge variant="secondary" className="capitalize">{p.gender}</Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground space-y-0.5">
                      {/* ✅ Patient ID highlighted for easy scanning */}
                      <p>
                        ID: <span className="font-mono font-semibold text-foreground bg-muted px-1.5 py-0.5 rounded text-xs">{p.patient_id}</span>
                      </p>
                      <p>Age: {p.age}</p>
                      {p.phone && <p>Phone: {p.phone}</p>}
                      {p.email && <p>Email: {p.email}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}