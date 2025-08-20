"use client"

import { useState, useEffect } from "react"
import { useBooking } from "@/components/booking/booking-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MapPin, Clock, Star, Car, Navigation, Search, Filter } from "lucide-react"

export const AvailableCabsDisplay = ({ onSelectCab, onDirectSelect }) => {
  const { availableCabs } = useBooking()
  const [searchLocation, setSearchLocation] = useState("")
  const [selectedFilter, setSelectedFilter] = useState("all")
  const [sortBy, setSortBy] = useState("arrival") // arrival, price, rating
  const [refreshing, setRefreshing] = useState(false)

  // Mock driver locations and real-time data
  const [driversWithLocation, setDriversWithLocation] = useState([])

  useEffect(() => {
    // Simulate real-time driver locations and status
    const enhancedDrivers = availableCabs.map((cab, index) => ({
      ...cab,
      location: {
        lat: 40.7128 + (Math.random() - 0.5) * 0.1, // Mock NYC coordinates
        lng: -74.006 + (Math.random() - 0.5) * 0.1,
        address: `${Math.floor(Math.random() * 999) + 1} ${
          ["Broadway", "5th Ave", "Park Ave", "Madison Ave", "Lexington Ave"][Math.floor(Math.random() * 5)]
        }`,
      },
      isMoving: Math.random() > 0.3,
      lastUpdate: new Date().toISOString(),
      tripCount: Math.floor(Math.random() * 50) + 10,
    }))
    setDriversWithLocation(enhancedDrivers)

    // Simulate real-time updates
    const interval = setInterval(() => {
      setDriversWithLocation((prev) =>
        prev.map((driver) => ({
          ...driver,
          estimatedArrival: Math.max(1, driver.estimatedArrival + (Math.random() > 0.5 ? -1 : 1)),
          location: {
            ...driver.location,
            lat: driver.location.lat + (Math.random() - 0.5) * 0.001,
            lng: driver.location.lng + (Math.random() - 0.5) * 0.001,
          },
          lastUpdate: new Date().toISOString(),
        })),
      )
    }, 5000)

    return () => clearInterval(interval)
  }, [availableCabs])

  const handleRefresh = async () => {
    setRefreshing(true)
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setRefreshing(false)
  }

  const filteredAndSortedCabs = driversWithLocation
    .filter((cab) => {
      if (selectedFilter === "all") return true
      if (selectedFilter === "nearby") return cab.estimatedArrival <= 10
      if (selectedFilter === "premium") return cab.type === "Premium"
      if (selectedFilter === "economy") return cab.type === "UberX"
      return true
    })
    .filter((cab) => {
      if (!searchLocation) return true
      return (
        cab.location.address.toLowerCase().includes(searchLocation.toLowerCase()) ||
        cab.driver.toLowerCase().includes(searchLocation.toLowerCase()) ||
        cab.vehicle.toLowerCase().includes(searchLocation.toLowerCase())
      )
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "arrival":
          return a.estimatedArrival - b.estimatedArrival
        case "price":
          return a.baseFare - b.baseFare
        case "rating":
          return b.rating - a.rating
        default:
          return 0
      }
    })

  const getFilterCount = (filter) => {
    switch (filter) {
      case "nearby":
        return driversWithLocation.filter((cab) => cab.estimatedArrival <= 10).length
      case "premium":
        return driversWithLocation.filter((cab) => cab.type === "Premium").length
      case "economy":
        return driversWithLocation.filter((cab) => cab.type === "UberX").length
      default:
        return driversWithLocation.length
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Available Drivers</h2>
        <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing}>
          {refreshing ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by location, driver, or vehicle..."
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            <Button
              variant={selectedFilter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedFilter("all")}
            >
              All ({getFilterCount("all")})
            </Button>
            <Button
              variant={selectedFilter === "nearby" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedFilter("nearby")}
            >
              Nearby ({getFilterCount("nearby")})
            </Button>
            <Button
              variant={selectedFilter === "economy" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedFilter("economy")}
            >
              Economy ({getFilterCount("economy")})
            </Button>
            <Button
              variant={selectedFilter === "premium" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedFilter("premium")}
            >
              Premium ({getFilterCount("premium")})
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Sort by:</span>
            <Button variant={sortBy === "arrival" ? "default" : "ghost"} size="sm" onClick={() => setSortBy("arrival")}>
              Arrival Time
            </Button>
            <Button variant={sortBy === "price" ? "default" : "ghost"} size="sm" onClick={() => setSortBy("price")}>
              Price
            </Button>
            <Button variant={sortBy === "rating" ? "default" : "ghost"} size="sm" onClick={() => setSortBy("rating")}>
              Rating
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Map View */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            Live Driver Locations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-muted rounded-lg h-64 flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20"></div>
            <div className="text-center z-10">
              <Navigation className="h-12 w-12 text-primary mx-auto mb-2" />
              <p className="text-muted-foreground">Interactive map with {filteredAndSortedCabs.length} drivers</p>
              <p className="text-sm text-muted-foreground">Real-time locations and availability</p>
            </div>
            {/* Mock driver pins */}
            <div className="absolute top-4 left-4 bg-primary text-primary-foreground rounded-full p-1">
              <Car className="h-3 w-3" />
            </div>
            <div className="absolute top-12 right-8 bg-secondary text-secondary-foreground rounded-full p-1">
              <Car className="h-3 w-3" />
            </div>
            <div className="absolute bottom-8 left-12 bg-primary text-primary-foreground rounded-full p-1">
              <Car className="h-3 w-3" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Available Drivers List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">
            {filteredAndSortedCabs.length} Driver{filteredAndSortedCabs.length !== 1 ? "s" : ""} Available
          </h3>
          <Badge variant="secondary" className="animate-pulse">
            Live Updates
          </Badge>
        </div>

        {filteredAndSortedCabs.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Car className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No drivers match your current filters</p>
              <p className="text-sm text-muted-foreground">Try adjusting your search or filters</p>
            </CardContent>
          </Card>
        ) : (
          filteredAndSortedCabs.map((cab) => (
            <Card
              key={cab.id}
              className="cursor-pointer hover:shadow-md transition-all duration-200 border-l-4 border-l-primary/20"
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-4">
                  {/* Driver Avatar and Info */}
                  <div className="flex items-center gap-3 flex-1">
                    <div className="relative">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback>
                          {cab.driver
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </AvatarFallback>
                      </Avatar>
                      {cab.isMoving && (
                        <div className="absolute -top-1 -right-1 bg-green-500 rounded-full p-1">
                          <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{cab.driver}</h4>
                        <Badge variant="outline" className="text-xs">
                          {cab.type}
                        </Badge>
                        {cab.isMoving && (
                          <Badge variant="secondary" className="text-xs">
                            Moving
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <span>{cab.rating}</span>
                        </div>
                        <span>•</span>
                        <span>{cab.tripCount} trips</span>
                        <span>•</span>
                        <span>{cab.vehicle}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-3 w-3 text-primary" />
                        <span>{cab.location.address}</span>
                      </div>
                    </div>
                  </div>

                  {/* Arrival and Price Info */}
                  <div className="text-right space-y-2">
                    <div className="flex items-center gap-1 text-sm">
                      <Clock className="h-3 w-3 text-primary" />
                      <span className="font-semibold">{cab.estimatedArrival} min</span>
                    </div>
                    <p className="text-lg font-bold">${cab.baseFare}</p>
                    <p className="text-xs text-muted-foreground">Base fare</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 mt-4 pt-3 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 bg-transparent"
                    onClick={() => onSelectCab && onSelectCab(cab)}
                  >
                    View Details
                  </Button>
                  <Button size="sm" className="flex-1" onClick={() => onDirectSelect && onDirectSelect(cab)}>
                    Select Driver
                  </Button>
                </div>

                {/* Last Update */}
                <p className="text-xs text-muted-foreground mt-2">
                  Updated {Math.floor((new Date() - new Date(cab.lastUpdate)) / 1000)}s ago
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
