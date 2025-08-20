"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { MapPin } from "lucide-react"

export default function LeafletMap({
  drivers = [],
  onLocationSelect,
  showDrivers = true,
  height = "400px",
  userRole = "customer",
  routeLocations = null, // Added routeLocations prop
  routeInfo = null, // Added routeInfo prop
}) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersRef = useRef([])
  const routeMarkersRef = useRef([]) // Added ref for route markers
  const [currentLocation, setCurrentLocation] = useState(null)
  const [selectedCity, setSelectedCity] = useState("New York")
  const [isMapLoaded, setIsMapLoaded] = useState(false)

  // Real city coordinates
  const cities = {
    "New York": { lat: 40.7128, lng: -74.006, zoom: 12 },
    "Los Angeles": { lat: 34.0522, lng: -118.2437, zoom: 12 },
    Chicago: { lat: 41.8781, lng: -87.6298, zoom: 12 },
    Houston: { lat: 29.7604, lng: -95.3698, zoom: 12 },
    Phoenix: { lat: 33.4484, lng: -112.074, zoom: 12 },
    Philadelphia: { lat: 39.9526, lng: -75.1652, zoom: 12 },
    "San Antonio": { lat: 29.4241, lng: -98.4936, zoom: 12 },
    "San Diego": { lat: 32.7157, lng: -117.1611, zoom: 12 },
    Dallas: { lat: 32.7767, lng: -96.797, zoom: 12 },
    "San Jose": { lat: 37.3382, lng: -121.8863, zoom: 12 },
    Austin: { lat: 30.2672, lng: -97.7431, zoom: 12 },
    Jacksonville: { lat: 30.3322, lng: -81.6557, zoom: 12 },
  }

  // Initialize map
  useEffect(() => {
    if (typeof window === "undefined" || mapInstanceRef.current) return

    // Load Leaflet dynamically
    const loadLeaflet = async () => {
      const L = (await import("leaflet")).default

      // Fix default markers
      delete L.Icon.Default.prototype._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
      })

      const cityCoords = cities[selectedCity]

      const map = L.map(mapRef.current).setView([cityCoords.lat, cityCoords.lng], cityCoords.zoom)

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map)

      mapInstanceRef.current = map
      setIsMapLoaded(true)

      // Try to get user's real location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords
            setCurrentLocation({ lat: latitude, lng: longitude })

            // Add user location marker
            const userIcon = L.divIcon({
              html: '<div style="background: #3b82f6; width: 12px; height: 12px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>',
              className: "user-location-marker",
              iconSize: [16, 16],
              iconAnchor: [8, 8],
            })

            L.marker([latitude, longitude], { icon: userIcon }).addTo(map).bindPopup("Your Location")
          },
          () => {
            console.log("[v0] Using default city location:", selectedCity)
          },
        )
      }

      // Handle map clicks for location selection
      if (onLocationSelect) {
        map.on("click", (e) => {
          onLocationSelect(e.latlng)
        })
      }
    }

    loadLeaflet()

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
        setIsMapLoaded(false)
      }
    }
  }, [selectedCity])

  // Update drivers on map
  useEffect(() => {
    if (!mapInstanceRef.current || !isMapLoaded || !showDrivers) return

    const L = window.L
    if (!L) return

    // Clear existing driver markers
    markersRef.current.forEach((marker) => {
      mapInstanceRef.current.removeLayer(marker)
    })
    markersRef.current = []

    // Add driver markers
    drivers.forEach((driver) => {
      if (driver.status === "online" && driver.location) {
        const driverIcon = L.divIcon({
          html: `<div style="background: ${driver.available ? "#10b981" : "#f59e0b"}; width: 20px; height: 20px; border-radius: 50%; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-size: 10px; font-weight: bold;">🚗</div>`,
          className: "driver-marker",
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        })

        const marker = L.marker([driver.location.lat, driver.location.lng], { icon: driverIcon })
          .addTo(mapInstanceRef.current)
          .bindPopup(`
            <div style="text-align: center;">
              <strong>${driver.name}</strong><br/>
              <span style="color: ${driver.available ? "#10b981" : "#f59e0b"};">
                ${driver.available ? "Available" : "Busy"}
              </span><br/>
              Rating: ${driver.rating || 4.8} ⭐<br/>
              ${driver.vehicle?.make} ${driver.vehicle?.model}
            </div>
          `)

        markersRef.current.push(marker)
      }
    })
  }, [drivers, isMapLoaded, showDrivers])

  // Handle route locations display
  useEffect(() => {
    if (!mapInstanceRef.current || !isMapLoaded || !routeLocations) return

    const L = window.L
    if (!L) return

    // Clear existing route markers
    routeMarkersRef.current.forEach((marker) => {
      mapInstanceRef.current.removeLayer(marker)
    })
    routeMarkersRef.current = []

    // Add pickup location marker
    if (routeLocations.pickup) {
      const pickupIcon = L.divIcon({
        html: `<div style="background: #10b981; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-size: 12px; font-weight: bold;">P</div>`,
        className: "pickup-marker",
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      })

      const pickupMarker = L.marker([routeLocations.pickup.lat, routeLocations.pickup.lng], { icon: pickupIcon })
        .addTo(mapInstanceRef.current)
        .bindPopup(`
          <div style="text-align: center;">
            <strong>📍 Pickup Location</strong><br/>
            <span>${routeLocations.pickup.name}</span>
          </div>
        `)

      routeMarkersRef.current.push(pickupMarker)
    }

    // Add destination location marker
    if (routeLocations.destination) {
      const destinationIcon = L.divIcon({
        html: `<div style="background: #ef4444; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-size: 12px; font-weight: bold;">D</div>`,
        className: "destination-marker",
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      })

      const destinationMarker = L.marker([routeLocations.destination.lat, routeLocations.destination.lng], {
        icon: destinationIcon,
      })
        .addTo(mapInstanceRef.current)
        .bindPopup(`
          <div style="text-align: center;">
            <strong>🎯 Destination</strong><br/>
            <span>${routeLocations.destination.name}</span>
          </div>
        `)

      routeMarkersRef.current.push(destinationMarker)
    }

    // Draw route line between pickup and destination
    if (routeLocations.pickup && routeLocations.destination) {
      const routeLine = L.polyline(
        [
          [routeLocations.pickup.lat, routeLocations.pickup.lng],
          [routeLocations.destination.lat, routeLocations.destination.lng],
        ],
        {
          color: "#3b82f6",
          weight: 4,
          opacity: 0.7,
          dashArray: "10, 10",
        },
      ).addTo(mapInstanceRef.current)

      routeMarkersRef.current.push(routeLine)

      // Fit map to show both locations
      const group = new L.featureGroup([
        L.marker([routeLocations.pickup.lat, routeLocations.pickup.lng]),
        L.marker([routeLocations.destination.lat, routeLocations.destination.lng]),
      ])
      mapInstanceRef.current.fitBounds(group.getBounds().pad(0.1))
    }
  }, [routeLocations, routeInfo, isMapLoaded])

  const changeCity = (cityName) => {
    setSelectedCity(cityName)
  }

  return (
    <div className="w-full">
      {/* City Selector */}
      <div className="mb-4 flex flex-wrap gap-2">
        {Object.keys(cities)
          .slice(0, 6)
          .map((city) => (
            <Button
              key={city}
              variant={selectedCity === city ? "default" : "outline"}
              size="sm"
              onClick={() => changeCity(city)}
            >
              {city}
            </Button>
          ))}
      </div>

      {/* Map Container */}
      <Card className="overflow-hidden">
        <div ref={mapRef} style={{ height, width: "100%" }} className="relative">
          {!isMapLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                <p className="text-sm text-muted-foreground">Loading map...</p>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Map Info */}
      <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>Your Location</span>
          </div>
          {routeLocations?.pickup && (
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <span>Pickup</span>
            </div>
          )}
          {routeLocations?.destination && (
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>Destination</span>
            </div>
          )}
          {showDrivers && (
            <>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Available Drivers</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span>Busy Drivers</span>
              </div>
            </>
          )}
        </div>
        <div className="flex items-center gap-1">
          <MapPin className="w-4 h-4" />
          <span>{selectedCity}</span>
        </div>
      </div>

      {/* Load Leaflet CSS */}
      <link
        rel="stylesheet"
        href="https://unpkg.com/leaflet@1.7.1/dist/leaflet.css"
        integrity="sha512-xodZBNTC5n17Xt2atTPuE1HxjVMSvLVW9ocqUKLsCC5CXdbqCmblAshOMAS6/keqq/sMZMZ19scR4PsZChSR7A=="
        crossOrigin=""
      />
    </div>
  )
}
