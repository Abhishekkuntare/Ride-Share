"use client"

import { useState } from "react"
import { useAuth } from "@/components/auth/auth-context"
import { useBooking } from "@/components/booking/booking-context"
import { RideSelection } from "@/components/booking/ride-selection"
import { BookingConfirmation } from "@/components/booking/booking-confirmation"
import { RideTracking } from "@/components/booking/ride-tracking"
import { AvailableCabsDisplay } from "@/components/cabs/available-cabs-display"
import { CabDetailsModal } from "@/components/cabs/cab-details-modal"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { MapPin, Clock, Star, User, History, Home, Car, Search, Navigation } from "lucide-react"

export const CustomerDashboard = () => {
  const { user, logout } = useAuth()
  const { currentBooking, bookingHistory, cancelBooking, availableCabs, selectDriver } = useBooking() // Add selectDriver from context
  const [activeTab, setActiveTab] = useState("home")
  const [bookingStep, setBookingStep] = useState("selection")
  const [selectedCabForDetails, setSelectedCabForDetails] = useState(null)
  const [showCabDetails, setShowCabDetails] = useState(false)
  const [pickupLocation, setPickupLocation] = useState("")
  const [destinationLocation, setDestinationLocation] = useState("")
  const [routeInfo, setRouteInfo] = useState(null)
  const [searchingRoute, setSearchingRoute] = useState(false)

  const geocodeLocation = async (locationName) => {
    const indianStates = {
      // Northern States
      "andhra pradesh": {
        lat: 15.9129,
        lng: 79.74,
        name: "Andhra Pradesh",
        description: "Known for Tirupati temple, spicy cuisine, and rich cultural heritage",
      },
      "arunachal pradesh": {
        lat: 28.218,
        lng: 94.7278,
        name: "Arunachal Pradesh",
        description: "Land of dawn-lit mountains, pristine valleys, and Buddhist monasteries",
      },
      assam: {
        lat: 26.2006,
        lng: 92.9376,
        name: "Assam",
        description: "Famous for tea gardens, Kaziranga National Park, and silk production",
      },
      bihar: {
        lat: 25.0961,
        lng: 85.3131,
        name: "Bihar",
        description: "Birthplace of Buddhism, ancient Nalanda University, and rich history",
      },
      chhattisgarh: {
        lat: 21.2787,
        lng: 81.8661,
        name: "Chhattisgarh",
        description: "Rich in minerals, tribal culture, and dense forests",
      },
      goa: {
        lat: 15.2993,
        lng: 74.124,
        name: "Goa",
        description: "Beautiful beaches, Portuguese heritage, and vibrant nightlife",
      },
      gujarat: {
        lat: 23.0225,
        lng: 72.5714,
        name: "Gujarat",
        description: "Business hub, Rann of Kutch, and birthplace of Mahatma Gandhi",
      },
      haryana: {
        lat: 29.0588,
        lng: 76.0856,
        name: "Haryana",
        description: "Agricultural prosperity, modern infrastructure, and industrial growth",
      },
      "himachal pradesh": {
        lat: 31.1048,
        lng: 77.1734,
        name: "Himachal Pradesh",
        description: "Hill stations, apple orchards, and adventure tourism destination",
      },
      jharkhand: {
        lat: 23.6102,
        lng: 85.2799,
        name: "Jharkhand",
        description: "Mineral-rich state, tribal heritage, and waterfalls",
      },
      karnataka: {
        lat: 15.3173,
        lng: 75.7139,
        name: "Karnataka",
        description: "IT capital Bangalore, palaces of Mysore, and coffee plantations",
      },
      kerala: {
        lat: 10.8505,
        lng: 76.2711,
        name: "Kerala",
        description: "God's Own Country, backwaters, spices, and Ayurveda",
      },
      "madhya pradesh": {
        lat: 22.9734,
        lng: 78.6569,
        name: "Madhya Pradesh",
        description: "Heart of India, Khajuraho temples, and wildlife sanctuaries",
      },
      maharashtra: {
        lat: 19.7515,
        lng: 75.7139,
        name: "Maharashtra",
        description: "Financial capital Mumbai, Bollywood, and industrial powerhouse",
      },
      manipur: {
        lat: 24.6637,
        lng: 93.9063,
        name: "Manipur",
        description: "Jewel of India, classical dance forms, and natural beauty",
      },
      meghalaya: {
        lat: 25.467,
        lng: 91.3662,
        name: "Meghalaya",
        description: "Abode of clouds, living root bridges, and highest rainfall",
      },
      mizoram: {
        lat: 23.1645,
        lng: 92.9376,
        name: "Mizoram",
        description: "Land of blue mountains, bamboo forests, and tribal culture",
      },
      nagaland: {
        lat: 26.1584,
        lng: 94.5624,
        name: "Nagaland",
        description: "Land of festivals, warrior tribes, and pristine landscapes",
      },
      odisha: {
        lat: 20.9517,
        lng: 85.0985,
        name: "Odisha",
        description: "Jagannath temple, classical dance Odissi, and ancient architecture",
      },
      punjab: {
        lat: 31.1471,
        lng: 75.3412,
        name: "Punjab",
        description: "Land of five rivers, Golden Temple, and agricultural abundance",
      },
      rajasthan: {
        lat: 27.0238,
        lng: 74.2179,
        name: "Rajasthan",
        description: "Land of kings, desert landscapes, and magnificent palaces",
      },
      sikkim: {
        lat: 27.533,
        lng: 88.5122,
        name: "Sikkim",
        description: "Himalayan state, Kanchenjunga views, and Buddhist monasteries",
      },
      "tamil nadu": {
        lat: 11.1271,
        lng: 78.6569,
        name: "Tamil Nadu",
        description: "Ancient temples, classical music, and rich Dravidian culture",
      },
      telangana: {
        lat: 18.1124,
        lng: 79.0193,
        name: "Telangana",
        description: "IT hub Hyderabad, Charminar, and modern development",
      },
      tripura: {
        lat: 23.9408,
        lng: 91.9882,
        name: "Tripura",
        description: "Royal heritage, bamboo crafts, and natural beauty",
      },
      "uttar pradesh": {
        lat: 26.8467,
        lng: 80.9462,
        name: "Uttar Pradesh",
        description: "Taj Mahal, Varanasi ghats, and spiritual significance",
      },
      uttarakhand: {
        lat: 30.0668,
        lng: 79.0193,
        name: "Uttarakhand",
        description: "Dev Bhoomi, yoga capital Rishikesh, and Himalayan peaks",
      },
      "west bengal": {
        lat: 22.9868,
        lng: 87.855,
        name: "West Bengal",
        description: "Cultural capital Kolkata, Durga Puja, and literary heritage",
      },

      // Union Territories
      "andaman and nicobar islands": {
        lat: 11.7401,
        lng: 92.6586,
        name: "Andaman and Nicobar Islands",
        description: "Pristine beaches, coral reefs, and marine biodiversity",
      },
      chandigarh: {
        lat: 30.7333,
        lng: 76.7794,
        name: "Chandigarh",
        description: "Planned city, modern architecture, and garden city",
      },
      "dadra and nagar haveli and daman and diu": {
        lat: 20.1809,
        lng: 73.0169,
        name: "Dadra and Nagar Haveli and Daman and Diu",
        description: "Coastal beauty, Portuguese influence, and serene beaches",
      },
      "jammu and kashmir": {
        lat: 34.0837,
        lng: 74.7973,
        name: "Jammu and Kashmir",
        description: "Paradise on earth, Dal Lake, and snow-capped mountains",
      },
      ladakh: {
        lat: 34.1526,
        lng: 77.5771,
        name: "Ladakh",
        description: "Land of high passes, Buddhist culture, and stark beauty",
      },
      lakshadweep: {
        lat: 10.5667,
        lng: 72.6417,
        name: "Lakshadweep",
        description: "Coral islands, turquoise waters, and marine paradise",
      },
      "new delhi": {
        lat: 28.6139,
        lng: 77.209,
        name: "New Delhi",
        description: "National capital, Red Fort, India Gate, and political center",
      },
      puducherry: {
        lat: 11.9416,
        lng: 79.8083,
        name: "Puducherry",
        description: "French colonial heritage, Auroville, and spiritual tourism",
      },

      // Major Cities (for convenience)
      delhi: {
        lat: 28.6139,
        lng: 77.209,
        name: "Delhi",
        description: "National capital region, historical monuments, and modern metro",
      },
      mumbai: {
        lat: 19.076,
        lng: 72.8777,
        name: "Mumbai",
        description: "Financial capital, Bollywood, and commercial hub",
      },
      bangalore: {
        lat: 12.9716,
        lng: 77.5946,
        name: "Bangalore",
        description: "Silicon Valley of India, IT capital, and garden city",
      },
      kolkata: {
        lat: 22.5726,
        lng: 88.3639,
        name: "Kolkata",
        description: "Cultural capital, Howrah Bridge, and intellectual heritage",
      },
      chennai: {
        lat: 13.0827,
        lng: 80.2707,
        name: "Chennai",
        description: "Detroit of India, Marina Beach, and South Indian culture",
      },
      hyderabad: {
        lat: 17.385,
        lng: 78.4867,
        name: "Hyderabad",
        description: "Cyberabad, Charminar, and biryani capital",
      },
      pune: {
        lat: 18.5204,
        lng: 73.8567,
        name: "Pune",
        description: "Oxford of the East, IT hub, and educational center",
      },
      ahmedabad: {
        lat: 23.0225,
        lng: 72.5714,
        name: "Ahmedabad",
        description: "Commercial capital of Gujarat, textile hub, and heritage city",
      },
      jaipur: {
        lat: 26.9124,
        lng: 75.7873,
        name: "Jaipur",
        description: "Pink City, royal palaces, and Rajasthani culture",
      },
      surat: {
        lat: 21.1702,
        lng: 72.8311,
        name: "Surat",
        description: "Diamond city, textile hub, and commercial center",
      },
    }

    const searchKey = locationName.toLowerCase().trim()

    // Check for exact state/city matches
    for (const [location, data] of Object.entries(indianStates)) {
      if (searchKey.includes(location) || location.includes(searchKey)) {
        return data
      }
    }

    return null
  }

  const calculateRoute = (pickup, destination) => {
    if (!pickup || !destination || pickup.lat === undefined || destination.lat === undefined) {
      return {
        distance: "0.0 km",
        duration: "0 min",
        estimatedFare: "0.00",
      }
    }

    const R = 6371 // Earth's radius in kilometers
    const dLat = ((destination.lat - pickup.lat) * Math.PI) / 180
    const dLon = ((destination.lng - pickup.lng) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((pickup.lat * Math.PI) / 180) *
        Math.cos((destination.lat * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    const distance = R * c

    let timeInMinutes
    if (distance < 10) {
      timeInMinutes = Math.round((distance / 20) * 60) // 20 km/h for short distances
    } else if (distance < 100) {
      timeInMinutes = Math.round((distance / 40) * 60) // 40 km/h for medium distances
    } else {
      timeInMinutes = Math.round((distance / 60) * 60) // 60 km/h for long distances
    }

    return {
      distance: distance.toFixed(1) + " km",
      duration: timeInMinutes + " min",
      estimatedFare: (distance * 2.5 + 5).toFixed(2), // Base fare + distance rate
    }
  }

  const handleSearchRoute = async () => {
    if (!pickupLocation.trim() || !destinationLocation.trim()) {
      alert("Please enter both pickup and destination locations")
      return
    }

    setSearchingRoute(true)

    try {
      // Geocode both locations
      const pickupCoords = await geocodeLocation(pickupLocation)
      const destinationCoords = await geocodeLocation(destinationLocation)

      if (!pickupCoords) {
        alert(`Pickup location "${pickupLocation}" not found. Please try a major city name.`)
        setSearchingRoute(false)
        return
      }

      if (!destinationCoords) {
        alert(`Destination "${destinationLocation}" not found. Please try a major city name.`)
        setSearchingRoute(false)
        return
      }

      // Calculate route info
      const route = calculateRoute(pickupCoords, destinationCoords)

      setRouteInfo({
        ...route,
        pickup: pickupCoords,
        destination: destinationCoords,
      })

      // Switch to cabs tab to show available cabs
      setActiveTab("cabs")
    } catch (error) {
      console.error("Error calculating route:", error)
      alert("Error calculating route. Please try again.")
    } finally {
      setSearchingRoute(false)
    }
  }

  const handleDriverSelect = (driver) => {
    console.log("[v0] Selected driver from map:", driver)
  }

  const handleBookingCreated = (booking) => {
    setBookingStep("confirmation")
  }

  const handleBookingConfirmed = () => {
    setBookingStep("tracking")
  }

  const handleBookingCancelled = () => {
    cancelBooking()
    setBookingStep("selection")
  }

  const handleRideCompleted = () => {
    setBookingStep("selection")
  }

  const handleCabSelected = (cab) => {
    setSelectedCabForDetails(cab)
    setShowCabDetails(true)
  }

  const handleCabDetailsSelect = (cab) => {
    setShowCabDetails(false)

    if (!pickupLocation.trim() || !destinationLocation.trim()) {
      alert("Please enter both pickup and destination locations first")
      setActiveTab("home")
      return
    }

    const result = selectDriver(cab, pickupLocation.trim(), destinationLocation.trim())
    if (result.success) {
      alert(`Successfully booked ${cab.driver}! Your ride is confirmed.`)
      setActiveTab("home") // Switch to home tab to see booking confirmation
    } else {
      alert(result.error || "Failed to book driver. Please try again.")
    }
  }

  const handleDirectDriverSelect = (cab) => {
    if (!pickupLocation.trim() || !destinationLocation.trim()) {
      alert("Please enter both pickup and destination locations first")
      setActiveTab("home")
      return
    }

    const result = selectDriver(cab, pickupLocation.trim(), destinationLocation.trim())
    if (result.success) {
      alert(`Successfully booked ${cab.driver}! Your ride is confirmed.`)
      setActiveTab("home") // Switch to home tab to see booking confirmation
    } else {
      alert(result.error || "Failed to book driver. Please try again.")
    }
  }

  const renderHomeTab = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            Plan Your Trip
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="pickup-input" className="text-sm font-medium">
              Pickup Location
            </label>
            <input
              id="pickup-input"
              type="text"
              placeholder="Enter pickup location (e.g., Pune)"
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="destination-input" className="text-sm font-medium">
              Destination
            </label>
            <input
              id="destination-input"
              type="text"
              placeholder="Where are you going? (e.g., Delhi)"
              value={destinationLocation}
              onChange={(e) => setDestinationLocation(e.target.value)}
              className="w-full px-3 py-2 border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <Button
            onClick={handleSearchRoute}
            disabled={searchingRoute || !pickupLocation.trim() || !destinationLocation.trim()}
            className="w-full"
          >
            {searchingRoute ? (
              <>
                <Search className="h-4 w-4 mr-2 animate-spin" />
                Searching Route...
              </>
            ) : (
              <>
                <Search className="h-4 w-4 mr-2" />
                Search Route
              </>
            )}
          </Button>

          {routeInfo && (
            <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/30">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Navigation className="h-6 w-6 text-primary" />
                  <span className="text-lg font-bold text-primary">Route Information</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="text-center p-3 bg-white/50 rounded-lg">
                    <div className="text-2xl font-bold text-primary">{routeInfo.distance}</div>
                    <div className="text-sm text-muted-foreground">Total Distance</div>
                  </div>
                  <div className="text-center p-3 bg-white/50 rounded-lg">
                    <div className="text-2xl font-bold text-secondary">{routeInfo.duration}</div>
                    <div className="text-sm text-muted-foreground">Estimated Time</div>
                  </div>
                  <div className="text-center p-3 bg-white/50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">${routeInfo.estimatedFare}</div>
                    <div className="text-sm text-muted-foreground">Estimated Fare</div>
                  </div>
                </div>

                <div className="space-y-2 mb-4 p-3 bg-white/30 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium">From: {routeInfo.pickup.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm font-medium">To: {routeInfo.destination.name}</span>
                  </div>
                </div>

                <Button className="w-full" onClick={() => setActiveTab("cabs")}>
                  <Car className="h-4 w-4 mr-2" />
                  Book This Route - View Available Cabs
                </Button>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      {currentBooking ? (
        <>
          {bookingStep === "confirmation" && (
            <BookingConfirmation
              booking={currentBooking}
              onConfirm={handleBookingConfirmed}
              onCancel={handleBookingCancelled}
            />
          )}
          {bookingStep === "tracking" && <RideTracking booking={currentBooking} onComplete={handleRideCompleted} />}
          {bookingStep === "selection" && (
            <Card>
              <CardContent className="p-6 text-center">
                <h3 className="text-lg font-semibold mb-2">Current Booking</h3>
                <p className="text-muted-foreground mb-4">
                  From: {currentBooking.pickup} → To: {currentBooking.destination}
                </p>
                <Badge variant="secondary">{currentBooking.status}</Badge>
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <RideSelection onBookingCreated={handleBookingCreated} />
      )}
    </div>
  )

  const renderCabsTab = () => (
    <AvailableCabsDisplay onSelectCab={handleCabSelected} onDirectSelect={handleDirectDriverSelect} />
  )

const renderHistoryTab = () => (
  <div className="space-y-4">
    <h2 className="text-2xl font-bold">Ride History</h2>
    {bookingHistory && bookingHistory.length === 0 ? (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">No rides yet</p>
          <p className="text-sm text-muted-foreground">Your ride history will appear here</p>
        </CardContent>
      </Card>
    ) : (
      bookingHistory
        // Sort history so newest rides appear first
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map((ride, index) => (
          <Card key={ride.id || index}>
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="h-4 w-4 text-primary" />
                    <span className="font-medium">{ride.pickup || "Unknown Pickup"}</span>
                    <span className="text-muted-foreground">→</span>
                    <span className="font-medium">{ride.destination || "Unknown Destination"}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {ride.createdAt
                        ? new Date(ride.createdAt).toLocaleString()
                        : "Unknown Date"}
                    </span>
                    <span>Driver: {ride.driverName || "Unknown Driver"}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">
                    ${ride.estimatedFare ? ride.estimatedFare.toFixed(2) : "0.00"}
                  </p>
                  {ride.rating && (
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm">{ride.rating}</span>
                    </div>
                  )}
                </div>
              </div>
              <Badge
                variant={ride.status === "completed" ? "default" : "secondary"}
                className="text-xs"
              >
                {ride.status || "pending"}
              </Badge>
            </CardContent>
          </Card>
        ))
    )}
  </div>
);

  const renderProfileTab = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="text-lg">
                {user.name && user.name.trim()
                  ? user.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .toUpperCase()
                  : "U"}
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="text-lg font-semibold">{user.name || "Unknown User"}</h3>
              <p className="text-muted-foreground">{user.email || "No email"}</p>
              <p className="text-muted-foreground">{user.phone || "No phone"}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4">
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-primary">{bookingHistory.length}</p>
                <p className="text-sm text-muted-foreground">Total Rides</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-primary">4.9</p>
                <p className="text-sm text-muted-foreground">Rating</p>
              </CardContent>
            </Card>
          </div>

          <Button variant="destructive" onClick={logout} className="w-full">
            Sign Out
          </Button>
        </CardContent>
      </Card>
    </div>
  )

  return (
    <div className="flex flex-col h-screen">
      <header className="bg-card border-b px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-primary">RideShare</h1>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Hello,</span>
            <span className="font-medium">{user.name.split(" ")[0]}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-auto p-4">
        {activeTab === "home" && renderHomeTab()}
        {activeTab === "cabs" && renderCabsTab()}
        {activeTab === "history" && renderHistoryTab()}
        {activeTab === "profile" && renderProfileTab()}
      </main>

      <nav className="bg-card border-t px-4 py-2">
        <div className="flex justify-around">
          <button
            onClick={() => setActiveTab("home")}
            className={`flex flex-col cursor-pointer items-center gap-1 p-2 rounded-lg transition-colors ${
              activeTab === "home" ? "text-primary bg-primary/10" : "text-muted-foreground"
            }`}
          >
            <Home className="h-5 w-5" />
            <span className="text-xs">Home</span>
          </button>
          <button
            onClick={() => setActiveTab("cabs")}
            className={`flex flex-col cursor-pointer items-center gap-1 p-2 rounded-lg transition-colors ${
              activeTab === "cabs" ? "text-primary bg-primary/10" : "text-muted-foreground"
            }`}
          >
            <Car className="h-5 w-5" />
            <span className="text-xs">Cabs</span>
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`flex flex-col cursor-pointer items-center gap-1 p-2 rounded-lg transition-colors ${
              activeTab === "history" ? "text-primary bg-primary/10" : "text-muted-foreground"
            }`}
          >
            <History className="h-5 w-5" />
            <span className="text-xs">History</span>
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`flex flex-col cursor-pointer items-center gap-1 p-2 rounded-lg transition-colors ${
              activeTab === "profile" ? "text-primary bg-primary/10" : "text-muted-foreground"
            }`}
          >
            <User className="h-5 w-5" />
            <span className="text-xs">Profile</span>
          </button>
        </div>
      </nav>

      <CabDetailsModal
        cab={selectedCabForDetails}
        isOpen={showCabDetails}
        onClose={() => setShowCabDetails(false)}
        onSelect={handleCabDetailsSelect}
      />
    </div>
  )
}
