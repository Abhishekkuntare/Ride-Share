"use client"

import { useState } from "react"
import { useBooking } from "./booking-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Star, Phone, MessageCircle } from "lucide-react"

export const BookingConfirmation = ({ booking, onConfirm, onCancel }) => {
  const { confirmBooking } = useBooking()
  const [isConfirming, setIsConfirming] = useState(false)

  const handleConfirm = async () => {
    setIsConfirming(true)
    const success = confirmBooking()
    if (success) {
      onConfirm()
    }
    setIsConfirming(false)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-center">Confirm your ride</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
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

          {/* Trip Details */}
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="bg-primary rounded-full p-1 mt-1">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Pickup</p>
                <p className="font-medium">{booking.pickup}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="bg-secondary rounded-full p-1 mt-1">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">Destination</p>
                <p className="font-medium">{booking.destination}</p>
              </div>
            </div>
          </div>

          {/* Ride Info */}
          <div className="grid grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Ride Type</p>
              <p className="font-semibold">{booking.cabType}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Arrival</p>
              <p className="font-semibold">{booking.estimatedArrival} min</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Fare</p>
              <p className="font-semibold">${booking.estimatedFare.toFixed(2)}</p>
            </div>
          </div>

          {/* Status */}
          <div className="text-center">
            <Badge variant="secondary" className="mb-2">
              {booking.status === "pending" ? "Waiting for confirmation" : booking.status}
            </Badge>
            <p className="text-sm text-muted-foreground">
              Your driver will arrive in approximately {booking.estimatedArrival} minutes
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button variant="outline" onClick={onCancel} className="flex-1 bg-transparent">
              Cancel Ride
            </Button>
            <Button onClick={handleConfirm} disabled={isConfirming} className="flex-1">
              {isConfirming ? "Confirming..." : "Confirm Ride"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
