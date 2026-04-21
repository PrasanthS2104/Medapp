'use client'

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function PatientsPage() {

  const [patients, setPatients] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)

  // 🔥 FETCH PATIENTS
  useEffect(() => {
    fetchPatients()
  }, [])

  const fetchPatients = async () => {
    try {
      const res = await fetch("/api/patients/")
      const data = await res.json()

      console.log("API DATA:", data)

      // ✅ FIX: ensure array
      if (Array.isArray(data)) {
        setPatients(data)
      } else if (data.results) {
        setPatients(data.results)
      } else {
        setPatients([])
      }

      setLoading(false)

    } catch (err) {
      console.log("Error fetching patients:", err)
      setPatients([])
      setLoading(false)
    }
  }

  // 🔥 ADD PATIENT
  const addPatient = async () => {
    try {
      const res = await fetch("/api/patients/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: "Test Patient",
          age: 25
        })
      })

      const data = await res.json()
      console.log("CREATED:", data)

      fetchPatients() // refresh list

    } catch (err) {
      console.log("Error adding patient:", err)
    }
  }

  // 🔍 SEARCH FILTER
  const filteredPatients = patients.filter((p: any) =>
    (p.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.patient_id || "").toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Patient Portal</h1>
          <p className="text-muted-foreground">Manage patient records</p>
        </div>

        <Button onClick={addPatient}>
          Add Patient
        </Button>
      </div>

      {/* TABLE CARD */}
      <Card>
        <CardHeader>
          <CardTitle>Patients</CardTitle>

          <Input
            placeholder="Search patients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </CardHeader>

        <CardContent>

          {loading ? (
            <p>Loading...</p>
          ) : filteredPatients.length === 0 ? (
            <p>No patients found</p>
          ) : (
            <div className="space-y-4">

              {filteredPatients.map((p: any) => (
                <div
                  key={p.patient_id}
                  className="flex items-center gap-4 border rounded-lg p-3"
                >

                  {/* QR IMAGE */}
                  {p.qr_image && (
                    <img
                      src={p.qr_image}
                      alt="QR"
                      width={60}
                      className="rounded"
                    />
                  )}

                  {/* DETAILS */}
                  <div>
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-sm text-muted-foreground">
                      ID: {p.patient_id}
                    </p>
                    <p className="text-sm">Age: {p.age}</p>
                  </div>

                </div>
              ))}

            </div>
          )}

        </CardContent>
      </Card>
    </div>
  )
}