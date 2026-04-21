'use client'

import { useEffect, useState } from "react"

export default function AlertsPage() {

  const [alerts, setAlerts] = useState<any[]>([])

  useEffect(() => {
    fetchAlerts()
  }, [])

  const fetchAlerts = async () => {
    const res = await fetch("/api/alerts/")
    const data = await res.json()
    setAlerts(Array.isArray(data) ? data : [])
  }

  return (
    <div>
      <h1 className="text-xl font-bold">Alerts</h1>

      {alerts.map((a:any)=>(
        <div key={a.id} className="border p-2 mt-2">
          {a.title} - {a.severity}
        </div>
      ))}
    </div>
  )
}