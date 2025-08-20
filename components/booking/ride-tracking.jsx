"use client"

import { useState, useEffect } from "react"
import { useBooking } from "./booking-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { MapPin, Clock, Star, Phone, MessageCircle, Navigation } from "lucide-react"

export const RideTracking = ({ booking, onComplete }) => {
  const { startRide, completeRide } = useBooking()
  const [rideProgress, setRideProgress] = useState(0)
  const [estimatedTime, setEstimatedTime] = useState(15)

  useEffect(() => {
    if (booking.status === "confirmed") {
      // Simulate ride progress
      const interval = setInterval(() => {
        setRideProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval)
            return 100
          }
          return prev + 2
        })
        setEstimatedTime((prev) => Math.max(0, prev - 0.3))
      }, 1000)

      return () => clearInterval(interval)
    }
  }, [booking.status])

  const handleStartRide = () => {
    startRide()
  }

  const handleCompleteRide = () => {
    completeRide(5)
    onComplete()
  }

  const getStatusMessage = () => {
    switch (booking.status) {
      case "confirmed":
        return "Driver is on the way"
      case "active":
        return "Ride in progress"
      default:
        return "Preparing your ride"
    }
  }

  return (
    <div className="space-y-6">
      {/* Map Area */}
      <Card>
        <CardContent className="p-0">
          <div className="bg-muted rounded-lg h-64 flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20"></div>
            <div className="text-center z-10">
              <Navigation className="h-12 w-12 text-primary mx-auto mb-2" />
              <p className="text-muted-foreground">Live tracking map</p>
              <p className="text-sm text-muted-foreground">
                {booking.status === "active" ? "Following your route" : "Locating your driver"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{getStatusMessage()}</CardTitle>
            <Badge variant={booking.status === "active" ? "default" : "secondary"}>{booking.status}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Progress Bar */}
          {booking.status === "active" && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Trip Progress</span>
                <span>{Math.round(rideProgress)}%</span>
              </div>
              <Progress value={rideProgress} className="w-full" />
            </div>
          )}

          {/* Driver Info */}
          <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
            <Avatar className="h-12 w-12">
              <AvatarFallback>
                {booking.driverName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="font-semibold">{booking.driverName}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <span>4.8</span>
                <span>•</span>
                <span>{booking.vehicle}</span>
              </div>
              <p className="text-sm font-medium">{booking.plateNumber}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline">
                <Phone className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline">
                <MessageCircle className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Trip Info */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-muted rounded-lg">
              <Clock className="h-5 w-5 text-primary mx-auto mb-1" />
              <p className="text-sm text-muted-foreground">{booking.status === "active" ? "ETA" : "Arrival"}</p>
              <p className="font-semibold">{Math.ceil(estimatedTime)} min</p>
            </div>
            <div className="text-center p-3 bg-muted rounded-lg">
              <MapPin className="h-5 w-5 text-primary mx-auto mb-1" />
              <p className="text-sm text-muted-foreground">Distance</p>
              <p className="font-semibold">{booking.distance} km</p>
            </div>
          </div>

          {/* Route Details */}
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="bg-primary rounded-full p-1 mt-1">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">From</p>
                <p className="font-medium">{booking.pickup}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-secondary rounded-full p-1 mt-1">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">To</p>
                <p className="font-medium">{booking.destination}</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4">
            {booking.status === "confirmed" && (
              <Button onClick={handleStartRide} className="w-full">
                Start Ride
              </Button>
            )}
            {booking.status === "active" && rideProgress >= 100 && (
              <Button onClick={handleCompleteRide} className="w-full">
                Complete Ride
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
