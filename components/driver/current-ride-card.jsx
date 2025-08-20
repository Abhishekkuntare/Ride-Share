"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Clock, Star, Phone, MessageCircle, Navigation } from "lucide-react"

export const CurrentRideCard = ({ ride, onStart, onComplete, onCancel }) => {
  const [rideProgress, setRideProgress] = useState(0)
  const [estimatedTime, setEstimatedTime] = useState(ride.estimatedDuration)

  useEffect(() => {
    if (ride.status === "in-progress") {
      const interval = setInterval(() => {
        setRideProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval)
            return 100
          }
          return prev + 1
        })
        setEstimatedTime((prev) => Math.max(0, prev - 0.2))
      }, 1000)

      return () => clearInterval(interval)
    }
  }, [ride.status])

  const getStatusMessage = () => {
    switch (ride.status) {
      case "accepted":
        return "Heading to pickup location"
      case "in-progress":
        return "Ride in progress"
      default:
        return "Processing ride"
    }
  }

  const getStatusColor = () => {
    switch (ride.status) {
      case "accepted":
        return "secondary"
      case "in-progress":
        return "default"
      default:
        return "secondary"
    }
  }

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{getStatusMessage()}</CardTitle>
          <Badge variant={getStatusColor()}>{ride.status}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress Bar for Active Rides */}
        {ride.status === "in-progress" && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Trip Progress</span>
              <span>{Math.round(rideProgress)}%</span>
            </div>
            <Progress value={rideProgress} className="w-full" />
          </div>
        )}

        {/* Customer Info */}
        <div className="flex items-center gap-4 p-3 bg-muted rounded-lg">
          <Avatar className="h-12 w-12">
            <AvatarFallback>
              {ride.customerName
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h3 className="font-semibold">{ride.customerName}</h3>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              <span>{ride.customerRating}</span>
            </div>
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

        {/* Trip Details */}
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="bg-primary rounded-full p-1 mt-1">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Pickup</p>
              <p className="font-medium">{ride.pickup}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="bg-secondary rounded-full p-1 mt-1">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Destination</p>
              <p className="font-medium">{ride.destination}</p>
            </div>
          </div>
        </div>

        {/* Trip Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-3 bg-muted rounded-lg">
            <Navigation className="h-5 w-5 text-primary mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Distance</p>
            <p className="font-semibold">{ride.distance} km</p>
          </div>
          <div className="text-center p-3 bg-muted rounded-lg">
            <Clock className="h-5 w-5 text-primary mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">{ride.status === "in-progress" ? "ETA" : "Duration"}</p>
            <p className="font-semibold">{Math.ceil(estimatedTime)} min</p>
          </div>
          <div className="text-center p-3 bg-muted rounded-lg">
            <span className="text-lg font-bold text-primary">$</span>
            <p className="text-xs text-muted-foreground">Fare</p>
            <p className="font-semibold">${ride.estimatedFare}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          {ride.status === "accepted" && (
            <>
              <Button variant="outline" onClick={() => onCancel()} className="flex-1">
                Cancel
              </Button>
              <Button onClick={() => onStart()} className="flex-1">
                Start Ride
              </Button>
            </>
          )}
          {ride.status === "in-progress" && (
            <>
              <Button variant="outline" onClick={() => onCancel()} className="flex-1">
                Emergency Cancel
              </Button>
              {rideProgress >= 90 && (
                <Button onClick={() => onComplete()} className="flex-1">
                  Complete Ride
                </Button>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
