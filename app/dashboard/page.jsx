"use client"

import { useAuth } from "@/components/auth/auth-context"
import { CustomerDashboard } from "@/components/dashboard/customer-dashboard"
import { DriverDashboard } from "@/components/dashboard/driver-dashboard"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function DashboardPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      {user.role === "customer" ? <CustomerDashboard /> : <DriverDashboard />}
    </div>
  )
}
