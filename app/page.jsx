"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { MapPin, Users, Star, Clock, Navigation, Search, Car } from "lucide-react"
import LeafletMap from "@/components/map/leaflet-map"
import { motion } from "framer-motion"

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [stats, setStats] = useState({ drivers: 0, rides: 0, cities: 12 })
  const [pickupLocation, setPickupLocation] = useState("")
  const [dropoffLocation, setDropoffLocation] = useState("")
  const [availableDrivers, setAvailableDrivers] = useState([])

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard")
    }

    // Load stats and drivers from localStorage
    const users = JSON.parse(localStorage.getItem("uber_users") || "[]")
    const drivers = users.filter((u) => u.role === "driver")
    const allRides = users.reduce((total, u) => total + (u.rides?.length || 0), 0)

    // Sample available drivers
    const sampleDrivers = drivers.map((driver) => ({
      ...driver,
      status: "online",
      available: Math.random() > 0.3,
      location: {
        lat: 40.7128 + (Math.random() - 0.5) * 0.1,
        lng: -74.006 + (Math.random() - 0.5) * 0.1,
      },
      rating: (4.2 + Math.random() * 0.8).toFixed(1),
      vehicle: {
        make: ["Toyota", "Honda", "Ford", "Chevrolet"][Math.floor(Math.random() * 4)],
        model: ["Camry", "Accord", "Focus", "Malibu"][Math.floor(Math.random() * 4)],
      },
    }))

    setStats({ drivers: drivers.length, rides: allRides, cities: 12 })
    setAvailableDrivers(sampleDrivers)
  }, [user, loading, router])

  const handleQuickBook = () => {
    if (!pickupLocation || !dropoffLocation) {
      alert("Please enter both pickup and dropoff locations")
      return
    }
    router.push("/auth")
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-secondary/10 to-background">
        {/* Header */}
        <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <motion.div
              className="flex items-center space-x-2"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-md">
                <MapPin className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">RideShare</span>
            </motion.div>
            <Button
              onClick={() => router.push("/auth")}
              variant="outline"
              className="hover:shadow-md transition"
            >
              Sign In
            </Button>
          </div>
        </header>

        {/* Hero Section */}
        <section className="container mx-auto px-4 py-20 text-center">
          <motion.h1
            className="text-4xl md:text-6xl font-extrabold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            Your Ride, Your Way
          </motion.h1>
          <motion.p
            className="text-lg md:text-xl text-muted-foreground mb-10 max-w-2xl mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.7 }}
          >
            Get a ride in minutes, or drive and earn money on your schedule. Safe, reliable, and
            available in cities worldwide.
          </motion.p>
        </section>

        {/* Booking + Map */}
        <section className="container mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Booking Form */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Card className="p-6 shadow-lg hover:shadow-xl transition rounded-2xl">
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Navigation className="w-6 h-6 text-primary" />
                Book Your Ride
              </h3>
              <div className="space-y-4">
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Enter pickup location"
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="relative">
                  <Navigation className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Enter destination"
                    value={dropoffLocation}
                    onChange={(e) => setDropoffLocation(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Button
                  onClick={handleQuickBook}
                  className="w-full shadow-md hover:shadow-xl transition"
                  size="lg"
                  disabled={!pickupLocation || !dropoffLocation}
                >
                  <Search className="w-5 h-5 mr-2" />
                  Find Rides
                </Button>
                <p className="text-sm text-muted-foreground text-center">
                  Sign up to book your first ride
                </p>
              </div>
            </Card>
          </motion.div>

          {/* Map + Drivers */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Card className="p-6 shadow-lg hover:shadow-xl transition rounded-2xl">
              <h3 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Car className="w-6 h-6 text-primary" />
                Nearby Drivers
              </h3>
              <LeafletMap drivers={availableDrivers} showDrivers={true} height="300px" />
              <div className="mt-4">
                {availableDrivers.filter((d) => d.available).slice(0, 3).map((driver, idx) => (
                  <motion.div
                    key={idx}
                    className="flex justify-between items-center bg-muted/30 rounded-lg p-3 mb-2 hover:bg-muted/50 transition"
                    whileHover={{ scale: 1.02 }}
                  >
                    <div>
                      <p className="font-semibold">{driver.name || "Driver"}</p>
                      <p className="text-sm text-muted-foreground">
                        {driver.vehicle.make} {driver.vehicle.model}
                      </p>
                    </div>
                    <span className="text-sm font-medium">⭐ {driver.rating}</span>
                  </motion.div>
                ))}
              </div>
              <div className="mt-2 text-center text-sm text-muted-foreground">
                {availableDrivers.filter((d) => d.available).length} drivers available nearby
              </div>
            </Card>
          </motion.div>
        </section>

        {/* CTA */}
        <section className="text-center py-12 z-0">
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
          >
            <Button
              size="lg"
              onClick={() => router.push("/auth")}
              className="text-lg px-8 py-6 hover:shadow-xl"
            >
              Get Started
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => router.push("/auth")}
              className="text-lg px-8 py-6 hover:shadow-md"
            >
              Drive & Earn
            </Button>
          </motion.div>
        </section>

        {/* Stats */}
        <section className="container mx-auto px-4 py-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: <Users className="w-12 h-12 text-primary mx-auto mb-4" />, label: "Active Drivers", value: stats.drivers + "+" },
            { icon: <Clock className="w-12 h-12 text-primary mx-auto mb-4" />, label: "Rides Completed", value: stats.rides + "+" },
            { icon: <MapPin className="w-12 h-12 text-primary mx-auto mb-4" />, label: "Cities Available", value: stats.cities + "+" },
          ].map((stat, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.05 }}
              className="bg-background rounded-2xl shadow-lg p-6 text-center"
            >
              {stat.icon}
              <CardTitle className="text-3xl font-bold">{stat.value}</CardTitle>
              <CardDescription>{stat.label}</CardDescription>
            </motion.div>
          ))}
        </section>

        {/* Footer */}
        <footer className="border-t bg-muted/50 py-8 mt-12">
          <div className="container mx-auto px-4 text-center text-muted-foreground">
            <p>&copy; 2025 RideShare. All rights reserved.</p>
          </div>
        </footer>
      </div>
    )
  }

  return null
}
