"use client"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { MapPin, Star, Car, Clock, Phone, MessageCircle, Shield, Award } from "lucide-react"

export const CabDetailsModal = ({ cab, isOpen, onClose, onSelect }) => {
  if (!cab) return null

  const mockReviews = [
    { id: 1, rating: 5, comment: "Great driver, very professional!", customer: "Sarah M." },
    { id: 2, rating: 4, comment: "Clean car and safe driving.", customer: "John D." },
    { id: 3, rating: 5, comment: "Always on time and friendly.", customer: "Emma L." },
  ]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Driver Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Driver Profile */}
          <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-lg">
                {cab.driver
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h3 className="text-lg font-semibold">{cab.driver}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span>{cab.rating} rating</span>
                <span>•</span>
                <span>{cab.tripCount || 150} trips</span>
              </div>
              <div className="flex gap-2 mt-2">
                <Badge variant="secondary">
                  <Shield className="h-3 w-3 mr-1" />
                  Verified
                </Badge>
                <Badge variant="secondary">
                  <Award className="h-3 w-3 mr-1" />
                  Pro Driver
                </Badge>
              </div>
            </div>
          </div>

          {/* Vehicle Info */}
          <Card>
            <CardContent className="p-4">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Car className="h-4 w-4 text-primary" />
                Vehicle Information
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Make & Model</span>
                  <span className="font-medium">{cab.vehicle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">License Plate</span>
                  <span className="font-medium">{cab.plateNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Ride Type</span>
                  <Badge variant="outline">{cab.type}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Year</span>
                  <span className="font-medium">2022</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Location & Timing */}
          <Card>
            <CardContent className="p-4">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                Location & Timing
              </h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Current Location</span>
                  <span className="font-medium">{cab.location?.address || "Downtown"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Estimated Arrival</span>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-primary" />
                    <span className="font-medium">{cab.estimatedArrival} minutes</span>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant="default">Available</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card>
            <CardContent className="p-4">
              <h4 className="font-semibold mb-3">Pricing</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Base Fare</span>
                  <span className="font-medium">${cab.baseFare}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Per KM</span>
                  <span className="font-medium">${cab.perKmRate}</span>
                </div>
                <div className="flex justify-between font-semibold pt-2 border-t">
                  <span>Estimated Total</span>
                  <span>${(cab.baseFare + 10 * cab.perKmRate).toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Reviews */}
          <Card>
            <CardContent className="p-4">
              <h4 className="font-semibold mb-3">Recent Reviews</h4>
              <div className="space-y-3">
                {mockReviews.slice(0, 2).map((review) => (
                  <div key={review.id} className="border-l-2 border-primary/20 pl-3">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-3 w-3 ${
                              i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-muted-foreground">{review.customer}</span>
                    </div>
                    <p className="text-sm text-muted-foreground">{review.comment}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1 bg-transparent">
              <Phone className="h-4 w-4 mr-2" />
              Call
            </Button>
            <Button variant="outline" className="flex-1 bg-transparent">
              <MessageCircle className="h-4 w-4 mr-2" />
              Message
            </Button>
          </div>

          <Button onClick={() => onSelect(cab)} className="w-full" size="lg">
            Select This Driver
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
