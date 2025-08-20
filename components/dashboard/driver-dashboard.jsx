"use client"

import { useState } from "react"
import { useAuth } from "@/components/auth/auth-context"
import { useDriver } from "@/components/driver/driver-context"
import { RideRequestCard } from "@/components/driver/ride-request-card"
import { CurrentRideCard } from "@/components/driver/current-ride-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Switch } from "@/components/ui/switch"
import { User, DollarSign, Car, Navigation, TrendingUp } from "lucide-react"

export const DriverDashboard = () => {
  const { user, logout } = useAuth()
  const {
    isOnline,
    currentRide,
    rideRequests,
    earnings,
    rideHistory,
    driverStats,
    toggleOnlineStatus,
    acceptRideRequest,
    declineRideRequest,
    startRide,
    completeRide,
    cancelRide,
  } = useDriver()
  const [activeTab, setActiveTab] = useState("home")

  const renderHomeTab = () => (
    <div className="space-y-6">
      {/* Online Status */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Driver Status</h3>
              <p className="text-sm text-muted-foreground">
                {isOnline ? "You're online and ready for rides" : "You're offline"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm">{isOnline ? "Online" : "Offline"}</span>
              <Switch checked={isOnline} onCheckedChange={toggleOnlineStatus} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Earnings Overview */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <DollarSign className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-lg font-bold">${earnings.today.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">Today</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-lg font-bold">${earnings.week.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground">This Week</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Car className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-lg font-bold">{driverStats.totalRides}</p>
            <p className="text-xs text-muted-foreground">Total Rides</p>
          </CardContent>
        </Card>
      </div>

      {/* Current Ride or Status */}
      {currentRide ? (
        <CurrentRideCard ride={currentRide} onStart={startRide} onComplete={completeRide} onCancel={cancelRide} />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Navigation className="h-5 w-5 text-primary" />
              Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                {isOnline ? "Waiting for ride requests..." : "Go online to start receiving requests"}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Ride Requests */}
      {isOnline && !currentRide && rideRequests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Ride Requests ({rideRequests.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {rideRequests.map((request) => (
              <RideRequestCard
                key={request.id}
                request={request}
                onAccept={acceptRideRequest}
                onDecline={declineRideRequest}
              />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )

  const renderEarningsTab = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Earnings</h2>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-primary">${earnings.today.toFixed(2)}</p>
            <p className="text-sm text-muted-foreground">Today's Earnings</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-primary">${earnings.week.toFixed(2)}</p>
            <p className="text-sm text-muted-foreground">Weekly Earnings</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-secondary">${earnings.month.toFixed(2)}</p>
            <p className="text-sm text-muted-foreground">Monthly Earnings</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-secondary">${earnings.total.toFixed(2)}</p>
            <p className="text-sm text-muted-foreground">Total Earnings</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Rides</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {rideHistory.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No rides completed yet</p>
          ) : (
            rideHistory.slice(0, 10).map((ride) => (
              <div key={ride.id} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                <div>
                  <p className="font-medium">{ride.customerName}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(ride.completedAt || ride.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-muted-foreground">{ride.distance} km</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">${ride.estimatedFare.toFixed(2)}</p>
                  <Badge variant={ride.status === "completed" ? "default" : "secondary"} className="text-xs">
                    {ride.status}
                  </Badge>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )

  const renderProfileTab = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Driver Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-lg">
                {user.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-lg font-semibold">{user.name}</h3>
              <p className="text-muted-foreground">{user.email}</p>
              <p className="text-muted-foreground">{user.phone}</p>
              <Badge className="mt-1">Verified Driver</Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4">
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-primary">{driverStats.rating}</p>
                <p className="text-sm text-muted-foreground">Rating</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-primary">{driverStats.totalRides}</p>
                <p className="text-sm text-muted-foreground">Total Rides</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="p-4">
              <h4 className="font-semibold mb-3">Driver Stats</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Acceptance Rate</span>
                  <span className="font-medium">{driverStats.acceptanceRate}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Earnings</span>
                  <span className="font-medium">${earnings.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <Badge variant={isOnline ? "default" : "secondary"}>{isOnline ? "Online" : "Offline"}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button variant="destructive" onClick={logout} className="w-full">
            Sign Out
          </Button>
        </CardContent>
      </Card>
    </div>
  )

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="bg-card border-b px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-primary">Driver Dashboard</h1>
          <div className="flex items-center gap-2">
            <Badge variant={isOnline ? "default" : "secondary"}>{isOnline ? "Online" : "Offline"}</Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-4">
        {activeTab === "home" && renderHomeTab()}
        {activeTab === "earnings" && renderEarningsTab()}
        {activeTab === "profile" && renderProfileTab()}
      </main>

      {/* Bottom Navigation */}
      <nav className="bg-card border-t px-4 py-2">
        <div className="flex justify-around">
          <button
            onClick={() => setActiveTab("home")}
            className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${
              activeTab === "home" ? "text-primary bg-primary/10" : "text-muted-foreground"
            }`}
          >
            <Car className="h-5 w-5" />
            <span className="text-xs">Drive</span>
          </button>
          <button
            onClick={() => setActiveTab("earnings")}
            className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${
              activeTab === "earnings" ? "text-primary bg-primary/10" : "text-muted-foreground"
            }`}
          >
            <DollarSign className="h-5 w-5" />
            <span className="text-xs">Earnings</span>
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-colors ${
              activeTab === "profile" ? "text-primary bg-primary/10" : "text-muted-foreground"
            }`}
          >
            <User className="h-5 w-5" />
            <span className="text-xs">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  )
}
