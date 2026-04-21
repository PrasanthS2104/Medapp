'use client'

import { useEffect, useState } from "react"

export default function AnalyticsPage() {

  const [stats, setStats] = useState<any>(null)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    const res = await fetch("/api/analytics/")
    const data = await res.json()
    setStats(data)
  }

  return (
    <div>
      <h1 className="text-xl font-bold">Analytics</h1>

      {stats && (
        <>
          <p>Total Patients: {stats.total}</p>
          <p>Avg Wait: {stats.wait}</p>
        </>
      )}
    </div>
  )
}