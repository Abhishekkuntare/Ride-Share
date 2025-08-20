"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Clock, Star, DollarSign, Navigation } from "lucide-react"

export const RideRequestCard = ({ request, onAccept, onDecline }) => {
  const [isResponding, setIsResponding] = useState(false)

  const handleAccept = async () => {
    setIsResponding(true)
    await onAccept(request.id)
    setIsResponding(false)
  }

  const handleDecline = async () => {
    setIsResponding(true)
    await onDecline(request.id)
    setIsResponding(false)
  }

  const timeAgo = () => {
    const now = new Date()
    const requestTime = new Date(request.requestTime)
    const diffInSeconds = Math.floor((now - requestTime) / 1000)

    if (diffInSeconds < 60) return `${diffInSeconds}s ago`
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
    return `${Math.floor(diffInSeconds / 3600)}h ago`
  }

  return (
    <Card className="border-primary/20 bg-primary/5">
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback>
                {request.customerName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div>
              <h4 className="font-semibold">{request.customerName}</h4>
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <span>{request.customerRating}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <Badge variant="secondary" className="text-xs">
              {timeAgo()}
            </Badge>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-start gap-2 text-sm">
            <div className="bg-primary rounded-full p-1 mt-0.5">
              <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
            </div>
            <div className="flex-1">
              <p className="text-xs text-muted-foreground">Pickup</p>
              <p className="font-medium">{request.pickup}</p>
            </div>
          </div>
          <div className="flex items-start gap-2 text-sm">
            <div className="bg-secondary rounded-full p-1 mt-0.5">
              <div className="w-1.5 h-1.5 bg-white rounded-full"></div>
            </div>
            <div className="flex-1">
              <p className="text-xs text-muted-foreground">Destination</p>
              <p className="font-medium">{request.destination}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-4 text-center">
          <div className="bg-muted rounded-lg p-2">
            <Navigation className="h-4 w-4 text-primary mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Distance</p>
            <p className="text-sm font-semibold">{request.distance} km</p>
          </div>
          <div className="bg-muted rounded-lg p-2">
            <Clock className="h-4 w-4 text-primary mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Duration</p>
            <p className="text-sm font-semibold">{request.estimatedDuration} min</p>
          </div>
          <div className="bg-muted rounded-lg p-2">
            <DollarSign className="h-4 w-4 text-primary mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Fare</p>
            <p className="text-sm font-semibold">${request.estimatedFare}</p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 bg-transparent"
            onClick={handleDecline}
            disabled={isResponding}
          >
            Decline
          </Button>
          <Button size="sm" className="flex-1" onClick={handleAccept} disabled={isResponding}>
            {isResponding ? "Accepting..." : "Accept"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
