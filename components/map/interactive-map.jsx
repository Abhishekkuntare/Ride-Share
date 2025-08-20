"use client"

import { useState, useEffect, useRef } from "react"
import { MapPin, Navigation, Car, User, Clock, Route } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

const CITY_LOCATIONS = {
  "New York, NY": { lat: 40.7128, lng: -74.006 },
  "Los Angeles, CA": { lat: 34.0522, lng: -118.2437 },
  "Chicago, IL": { lat: 41.8781, lng: -87.6298 },
  "Houston, TX": { lat: 29.7604, lng: -95.3698 },
  "Phoenix, AZ": { lat: 33.4484, lng: -112.074 },
  "Philadelphia, PA": { lat: 39.9526, lng: -75.1652 },
  "San Antonio, TX": { lat: 29.4241, lng: -98.4936 },
  "San Diego, CA": { lat: 32.7157, lng: -117.1611 },
  "Dallas, TX": { lat: 32.7767, lng: -96.797 },
  "San Jose, CA": { lat: 37.3382, lng: -121.8863 },
  "Austin, TX": { lat: 30.2672, lng: -97.7431 },
  "Jacksonville, FL": { lat: 30.3322, lng: -81.6557 },
}

export const InteractiveMap = ({
  userLocation,
  drivers = [],
  selectedRoute = null,
  pickupLocation = null,
  destinationLocation = null,
  onLocationSelect,
  onDriverSelect,
  mode = "customer", // customer or driver
  currentRide = null,
  className = "",
}) => {
  const mapRef = useRef(null)
  const [mapCenter, setMapCenter] = useState(userLocation || CITY_LOCATIONS["New York, NY"])
  const [zoom, setZoom] = useState(13)
  const [selectedDriver, setSelectedDriver] = useState(null)
  const [isSelectingLocation, setIsSelectingLocation] = useState(false)
  const [locationSelectMode, setLocationSelectMode] = useState(null) // 'pickup' or 'destination'
  const [currentCity, setCurrentCity] = useState("New York, NY")
  const [locationError, setLocationError] = useState(false)

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          }
          setMapCenter(newLocation)
          setLocationError(false)

          // Find closest city
          let closestCity = "New York, NY"
          let minDistance = Number.POSITIVE_INFINITY

          Object.entries(CITY_LOCATIONS).forEach(([city, coords]) => {
            const distance = Math.sqrt(
              Math.pow(coords.lat - newLocation.lat, 2) + Math.pow(coords.lng - newLocation.lng, 2),
            )
            if (distance < minDistance) {
              minDistance = distance
              closestCity = city
            }
          })

          setCurrentCity(closestCity)
          console.log("[v0] Location detected:", closestCity)

          if (onLocationSelect) {
            onLocationSelect("current", { ...newLocation, address: closestCity })
          }
        },
        (error) => {
          console.log("[v0] Geolocation error:", error.message)
          setLocationError(true)
          // Use default NYC location if geolocation fails
          setMapCenter(CITY_LOCATIONS["New York, NY"])
          setCurrentCity("New York, NY")
        },
      )
    } else {
      setLocationError(true)
      setMapCenter(CITY_LOCATIONS["New York, NY"])
      setCurrentCity("New York, NY")
    }
  }, [onLocationSelect])

  const handleMapClick = (event) => {
    if (isSelectingLocation && locationSelectMode && onLocationSelect) {
      const rect = mapRef.current.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      // Convert pixel coordinates to lat/lng (simplified)
      const lat = mapCenter.lat + (rect.height / 2 - y) * 0.0001
      const lng = mapCenter.lng + (x - rect.width / 2) * 0.0001

      onLocationSelect(locationSelectMode, { lat, lng, address: currentCity })
      setIsSelectingLocation(false)
      setLocationSelectMode(null)
    }
  }

  const handleDriverClick = (driver) => {
    setSelectedDriver(driver)
    if (onDriverSelect) {
      console.log("[v0] Selected driver from map:", JSON.stringify(driver))
      onDriverSelect(driver)
    }
  }

  const startLocationSelection = (mode) => {
    setLocationSelectMode(mode)
    setIsSelectingLocation(true)
  }

  const switchCity = () => {
    const cities = Object.keys(CITY_LOCATIONS)
    const currentIndex = cities.indexOf(currentCity)
    const nextIndex = (currentIndex + 1) % cities.length
    const nextCity = cities[nextIndex]

    setCurrentCity(nextCity)
    setMapCenter(CITY_LOCATIONS[nextCity])
    console.log("[v0] Switched to city:", nextCity)
  }

  const zoomIn = () => setZoom(Math.min(zoom + 1, 18))
  const zoomOut = () => setZoom(Math.max(zoom - 1, 8))

  const getDriverIcon = (driver) => {
    if (driver.status === "busy") return "🚗"
    if (driver.vehicleType === "premium") return "🚙"
    return "🚕"
  }

  return (
    <div className={`relative bg-muted rounded-lg overflow-hidden ${className}`}>
      <div className="absolute top-0 left-0 right-0 z-40 bg-background/95 backdrop-blur border-b p-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{currentCity}</span>
            {locationError && (
              <Badge variant="outline" className="text-xs">
                Simulated
              </Badge>
            )}
          </div>
          <Button size="sm" variant="ghost" onClick={switchCity}>
            Switch City
          </Button>
        </div>
      </div>

      {/* Map Container */}
      <div
        ref={mapRef}
        className="w-full h-full min-h-[300px] relative cursor-pointer bg-gradient-to-br from-blue-50 to-green-50 pt-12"
        onClick={handleMapClick}
      >
        {/* Grid Pattern for Map Effect */}
        <div className="absolute inset-0 opacity-10">
          <div className="grid grid-cols-12 grid-rows-12 h-full w-full">
            {Array.from({ length: 144 }).map((_, i) => (
              <div key={i} className="border border-gray-300"></div>
            ))}
          </div>
        </div>

        <div className="absolute inset-0 text-xs text-muted-foreground/50 pointer-events-none">
          <div className="absolute top-1/4 left-1/4">🏢 Downtown</div>
          <div className="absolute top-1/3 right-1/4">🏥 Hospital</div>
          <div className="absolute bottom-1/3 left-1/3">🏫 University</div>
          <div className="absolute bottom-1/4 right-1/3">✈️ Airport</div>
        </div>

        {/* User Location */}
        {(userLocation || !locationError) && (
          <div
            className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20"
            style={{
              left: "50%",
              top: "50%",
            }}
          >
            <div className="bg-blue-500 rounded-full p-2 shadow-lg border-2 border-white">
              <User className="h-4 w-4 text-white" />
            </div>
            <div className="absolute top-0 left-0 w-full h-full rounded-full bg-blue-500 opacity-30 animate-ping"></div>
          </div>
        )}

        {/* Pickup Location */}
        {pickupLocation && (
          <div
            className="absolute transform -translate-x-1/2 -translate-y-full z-20"
            style={{
              left: "40%",
              top: "60%",
            }}
          >
            <div className="bg-green-500 rounded-full p-2 shadow-lg border-2 border-white">
              <MapPin className="h-4 w-4 text-white" />
            </div>
            <div className="bg-green-500 text-white text-xs px-2 py-1 rounded mt-1 whitespace-nowrap">Pickup</div>
          </div>
        )}

        {/* Destination Location */}
        {destinationLocation && (
          <div
            className="absolute transform -translate-x-1/2 -translate-y-full z-20"
            style={{
              left: "70%",
              top: "30%",
            }}
          >
            <div className="bg-red-500 rounded-full p-2 shadow-lg border-2 border-white">
              <MapPin className="h-4 w-4 text-white" />
            </div>
            <div className="bg-red-500 text-white text-xs px-2 py-1 rounded mt-1 whitespace-nowrap">Destination</div>
          </div>
        )}

        {/* Route Line */}
        {selectedRoute && pickupLocation && destinationLocation && (
          <svg className="absolute inset-0 w-full h-full z-10">
            <path
              d={`M 40% 60% Q 55% 40% 70% 30%`}
              stroke="#3b82f6"
              strokeWidth="3"
              fill="none"
              strokeDasharray="5,5"
              className="animate-pulse"
            />
          </svg>
        )}

        {/* Available Drivers */}
        {mode === "customer" &&
          drivers.map((driver, index) => (
            <div
              key={driver.id}
              className="absolute transform -translate-x-1/2 -translate-y-1/2 z-15 cursor-pointer"
              style={{
                left: `${30 + ((index * 15) % 60)}%`,
                top: `${35 + ((index * 20) % 40)}%`,
              }}
              onClick={() => handleDriverClick(driver)}
            >
              <div
                className={`text-2xl transition-transform hover:scale-110 ${
                  selectedDriver?.id === driver.id ? "scale-125" : ""
                } ${driver.isOnline ? "" : "opacity-50"}`}
              >
                {driver.isOnline ? getDriverIcon(driver) : "🚗"}
              </div>
              {selectedDriver?.id === driver.id && (
                <Card className="absolute top-8 left-1/2 transform -translate-x-1/2 w-48 z-30">
                  <CardContent className="p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="text-lg">{getDriverIcon(driver)}</div>
                      <div>
                        <p className="font-semibold text-sm">{driver.driver}</p>
                        <p className="text-xs text-muted-foreground">{driver.vehicle}</p>
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {driver.estimatedArrival} min
                      </span>
                      <Badge variant={driver.isOnline ? "default" : "secondary"}>
                        {driver.isOnline ? "Available" : "Offline"}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          ))}

        {/* Current Ride Driver (for customer tracking) */}
        {currentRide && mode === "customer" && (
          <div
            className="absolute transform -translate-x-1/2 -translate-y-1/2 z-20"
            style={{
              left: "45%",
              top: "55%",
            }}
          >
            <div className="bg-primary rounded-full p-2 shadow-lg border-2 border-white animate-bounce">
              <Car className="h-4 w-4 text-white" />
            </div>
            <div className="bg-primary text-white text-xs px-2 py-1 rounded mt-1 whitespace-nowrap">
              {currentRide.driverName}
            </div>
          </div>
        )}

        {/* Location Selection Overlay */}
        {isSelectingLocation && (
          <div className="absolute inset-0 bg-black bg-opacity-20 z-25 flex items-center justify-center">
            <Card>
              <CardContent className="p-4 text-center">
                <MapPin className="h-8 w-8 text-primary mx-auto mb-2" />
                <p className="font-semibold">Select {locationSelectMode} location</p>
                <p className="text-sm text-muted-foreground">Tap anywhere on the map</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2 bg-transparent"
                  onClick={() => {
                    setIsSelectingLocation(false)
                    setLocationSelectMode(null)
                  }}
                >
                  Cancel
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 z-30 flex flex-col gap-2">
        <Button size="sm" variant="secondary" onClick={zoomIn}>
          +
        </Button>
        <Button size="sm" variant="secondary" onClick={zoomOut}>
          -
        </Button>
        <Button size="sm" variant="secondary">
          <Navigation className="h-4 w-4" />
        </Button>
      </div>

      {/* Location Selection Buttons (for customers) */}
      {mode === "customer" && !currentRide && (
        <div className="absolute bottom-4 left-4 z-30 flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => startLocationSelection("pickup")}>
            <MapPin className="h-4 w-4 mr-1" />
            Set Pickup
          </Button>
          <Button size="sm" variant="secondary" onClick={() => startLocationSelection("destination")}>
            <Route className="h-4 w-4 mr-1" />
            Set Destination
          </Button>
        </div>
      )}

      {/* Route Info */}
      {selectedRoute && (
        <div className="absolute bottom-4 right-4 z-30">
          <Card>
            <CardContent className="p-3">
              <div className="flex items-center gap-2 text-sm">
                <Route className="h-4 w-4 text-primary" />
                <span>
                  {selectedRoute.distance} • {selectedRoute.duration}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
