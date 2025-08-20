"use client"

import { createContext, useContext, useState, useEffect } from "react"
import { useAuth } from "@/components/auth/auth-context"

const BookingContext = createContext()

export const useBooking = () => {
  const context = useContext(BookingContext)
  if (!context) {
    throw new Error("useBooking must be used within a BookingProvider")
  }
  return context
}

export const BookingProvider = ({ children }) => {
  const { user } = useAuth()
  const [currentBooking, setCurrentBooking] = useState(null)
  const [bookingHistory, setBookingHistory] = useState([])
  const [availableCabs, setAvailableCabs] = useState([])

  // Mock available cabs data
  const mockCabs = [
    {
      id: "cab1",
      type: "UberX",
      driver: "John Doe",
      rating: 4.8,
      vehicle: "Toyota Camry",
      plateNumber: "ABC-123",
      estimatedArrival: 5,
      baseFare: 12,
      perKmRate: 1.5,
      description: "Affordable, everyday rides",
    },
    {
      id: "cab2",
      type: "Comfort",
      driver: "Sarah Wilson",
      rating: 4.9,
      vehicle: "Honda Accord",
      plateNumber: "XYZ-789",
      estimatedArrival: 8,
      baseFare: 18,
      perKmRate: 2.0,
      description: "Newer cars with extra legroom",
    },
    {
      id: "cab3",
      type: "Premium",
      driver: "Mike Johnson",
      rating: 5.0,
      vehicle: "BMW 3 Series",
      plateNumber: "LUX-456",
      estimatedArrival: 12,
      baseFare: 25,
      perKmRate: 3.0,
      description: "High-end cars for a premium experience",
    },
  ]

  useEffect(() => {
    if (user) {
      // Load booking history from localStorage
      const savedHistory = localStorage.getItem(`booking_history_${user.id}`)
      if (savedHistory) {
        setBookingHistory(JSON.parse(savedHistory))
      }

      // Load current booking if exists
      const savedBooking = localStorage.getItem(`current_booking_${user.id}`)
      if (savedBooking) {
        setCurrentBooking(JSON.parse(savedBooking))
      }

      const registeredDrivers = JSON.parse(localStorage.getItem("available_drivers") || "[]")

      // Convert registered drivers to proper cab format
      const formattedRegisteredDrivers = registeredDrivers.map((driver, index) => ({
        id: driver.id || `driver_${index}`,
        type: driver.vehicleType || "UberX",
        driver: driver.name || "Unknown Driver",
        rating: driver.rating || 4.5,
        vehicle: driver.vehicle || "Toyota Camry",
        plateNumber: driver.plateNumber || `REG-${Math.floor(Math.random() * 999)}`,
        estimatedArrival: Math.floor(Math.random() * 15) + 3,
        baseFare: driver.baseFare || 12,
        perKmRate: driver.perKmRate || 1.5,
        description: driver.description || "Registered driver",
        isRegistered: true, // Mark as registered driver
      }))

      // Combine mock drivers with properly formatted registered drivers
      const allDrivers = [...mockCabs, ...formattedRegisteredDrivers]

      const enhancedCabs = allDrivers.map((cab) => ({
        ...cab,
        isOnline: cab.isRegistered ? true : Math.random() > 0.3, // All registered drivers are online
        estimatedArrival: Math.floor(Math.random() * 15) + 3,
      }))

      setAvailableCabs(enhancedCabs.filter((cab) => cab.isOnline)) // Only show online cabs

      // Set up real-time sync
      const interval = setInterval(() => {
        const currentBookingData = localStorage.getItem(`current_booking_${user.id}`)
        if (currentBookingData) {
          const parsedBooking = JSON.parse(currentBookingData)
          setCurrentBooking(parsedBooking)
        } else {
          setCurrentBooking(null)
        }
      }, 2000)

      return () => clearInterval(interval)
    }
  }, [user])

  const calculateFare = (distance, cabType) => {
    const cab = availableCabs.find((c) => c.type === cabType)
    if (!cab) return 0
    return cab.baseFare + distance * cab.perKmRate
  }

  const createBooking = (bookingData) => {
    const booking = {
      id: `booking_${Date.now()}`,
      userId: user.id,
      ...bookingData,
      status: "pending",
      createdAt: new Date().toISOString(),
      estimatedFare: calculateFare(bookingData.distance || 10, bookingData.cabType),
    }

    setCurrentBooking(booking)
    localStorage.setItem(`current_booking_${user.id}`, JSON.stringify(booking))

    // Trigger global booking creation through booking manager
    const bookingManager = JSON.parse(localStorage.getItem("global_bookings") || "[]")
    const globalBooking = { ...booking, customerId: user.id, customerName: user.name }
    bookingManager.push(globalBooking)
    localStorage.setItem("global_bookings", JSON.stringify(bookingManager))

    return booking
  }

  const confirmBooking = () => {
    if (!currentBooking) return false

    const confirmedBooking = {
      ...currentBooking,
      status: "confirmed",
      confirmedAt: new Date().toISOString(),
    }

    setCurrentBooking(confirmedBooking)
    localStorage.setItem(`current_booking_${user.id}`, JSON.stringify(confirmedBooking))
    return true
  }

  const startRide = () => {
    if (!currentBooking) return false

    const activeBooking = {
      ...currentBooking,
      status: "active",
      startedAt: new Date().toISOString(),
    }

    setCurrentBooking(activeBooking)
    localStorage.setItem(`current_booking_${user.id}`, JSON.stringify(activeBooking))
    return true
  }

  const completeRide = (rating = 5) => {
    if (!currentBooking) return false

    const completedBooking = {
      ...currentBooking,
      status: "completed",
      completedAt: new Date().toISOString(),
      rating,
    }

    // Add to history
    const updatedHistory = [completedBooking, ...bookingHistory]
    setBookingHistory(updatedHistory)
    localStorage.setItem(`booking_history_${user.id}`, JSON.stringify(updatedHistory))

    // Clear current booking
    setCurrentBooking(null)
    localStorage.removeItem(`current_booking_${user.id}`)
    return true
  }

  const cancelBooking = () => {
    if (!currentBooking) return false

    const cancelledBooking = {
      ...currentBooking,
      status: "cancelled",
      cancelledAt: new Date().toISOString(),
    }

    // Add to history
    const updatedHistory = [cancelledBooking, ...bookingHistory]
    setBookingHistory(updatedHistory)
    localStorage.setItem(`booking_history_${user.id}`, JSON.stringify(updatedHistory))

    // Clear current booking
    setCurrentBooking(null)
    localStorage.removeItem(`current_booking_${user.id}`)
    return true
  }

  const selectDriver = (selectedCab, pickupLocation, destinationLocation) => {
    if (!selectedCab || !pickupLocation || !destinationLocation) {
      return { success: false, error: "Missing required information" }
    }

    const booking = {
      id: `booking_${Date.now()}`,
      userId: user.id,
      driverId: selectedCab.id,
      driverName: selectedCab.driver,
      cabType: selectedCab.type,
      vehicle: selectedCab.vehicle,
      plateNumber: selectedCab.plateNumber,
      pickup: pickupLocation,
      destination: destinationLocation,
      status: "pending",
      createdAt: new Date().toISOString(),
      estimatedArrival: selectedCab.estimatedArrival,
      estimatedFare: selectedCab.baseFare,
    }

    setCurrentBooking(booking)
    localStorage.setItem(`current_booking_${user.id}`, JSON.stringify(booking))

    // Trigger global booking creation through booking manager
    const bookingManager = JSON.parse(localStorage.getItem("global_bookings") || "[]")
    const globalBooking = { ...booking, customerId: user.id, customerName: user.name }
    bookingManager.push(globalBooking)
    localStorage.setItem("global_bookings", JSON.stringify(bookingManager))

    return { success: true, booking }
  }

  const value = {
    currentBooking,
    bookingHistory,
    availableCabs,
    createBooking,
    confirmBooking,
    startRide,
    completeRide,
    cancelBooking,
    calculateFare,
    selectDriver, // Add selectDriver to context value
  }

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}
