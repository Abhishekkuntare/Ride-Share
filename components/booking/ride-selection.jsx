"use client"

import { useState } from "react"
import { useBooking } from "./booking-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { MapPin, Clock, Star, Car } from "lucide-react"

export const RideSelection = ({ onBookingCreated }) => {
  const { availableCabs, createBooking, calculateFare } = useBooking()
  const [pickup, setPickup] = useState("")
  const [destination, setDestination] = useState("")
  const [selectedCab, setSelectedCab] = useState(null)
  const [distance] = useState(10) // Mock distance in km

  const handleBookRide = () => {
    if (!pickup || !destination || !selectedCab) return

    const booking = createBooking({
      pickup,
      destination,
      distance,
      cabType: selectedCab.type,
      cabId: selectedCab.id,
      driverName: selectedCab.driver,
      vehicle: selectedCab.vehicle,
      plateNumber: selectedCab.plateNumber,
      estimatedArrival: selectedCab.estimatedArrival,
    })

    onBookingCreated(booking)
  }

  return (
    <div className="space-y-6">
      {/* Location Inputs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            Where to?
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="pickup">Pickup Location</Label>
            <Input
              id="pickup"
              placeholder="Enter pickup location"
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="destination">Destination</Label>
            <Input
              id="destination"
              placeholder="Where are you going?"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            />
          </div>
          {pickup && destination && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>Estimated distance: {distance} km</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Available Cabs */}
      {pickup && destination && (
        <Card>
          <CardHeader>
            <CardTitle>Choose your ride</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {availableCabs.map((cab) => (
              <Card
                key={cab.id}
                className={`cursor-pointer transition-all ${
                  selectedCab?.id === cab.id ? "ring-2 ring-primary bg-primary/5" : "hover:bg-accent"
                }`}
                onClick={() => setSelectedCab(cab)}
              >
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="bg-primary/10 p-2 rounded-lg">
                        <Car className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-semibold">{cab.type}</h4>
                          <Badge variant="secondary" className="text-xs">
                            {cab.estimatedArrival} min
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{cab.description}</p>
                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1">
                            <Avatar className="h-6 w-6">
                              <AvatarFallback className="text-xs">
                                {cab.driver
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <span>{cab.driver}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span>{cab.rating}</span>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {cab.vehicle} • {cab.plateNumber}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">${calculateFare(distance, cab.type).toFixed(2)}</p>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>{cab.estimatedArrival} min away</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Book Button */}
      {selectedCab && (
        <Button onClick={handleBookRide} className="w-full" size="lg">
          Book {selectedCab.type} - ${calculateFare(distance, selectedCab.type).toFixed(2)}
        </Button>
      )}
    </div>
  )
}
