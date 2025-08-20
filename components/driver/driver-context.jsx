"use client"

import { createContext, useContext, useState, useEffect } from "react"
import { useAuth } from "@/components/auth/auth-context"

const DriverContext = createContext()

export const useDriver = () => {
  const context = useContext(DriverContext)
  if (!context) {
    throw new Error("useDriver must be used within a DriverProvider")
  }
  return context
}

export const DriverProvider = ({ children }) => {
  const { user } = useAuth()
  const [isOnline, setIsOnline] = useState(false)
  const [currentRide, setCurrentRide] = useState(null)
  const [rideRequests, setRideRequests] = useState([])
  const [earnings, setEarnings] = useState({
    today: 0,
    week: 0,
    month: 0,
    total: 0,
  })
  const [rideHistory, setRideHistory] = useState([])
  const [driverStats, setDriverStats] = useState({
    rating: 4.8,
    totalRides: 0,
    acceptanceRate: 95,
  })

  useEffect(() => {
    if (user && user.role === "driver") {
      // Load driver data from localStorage
      const savedEarnings = localStorage.getItem(`driver_earnings_${user.id}`)
      if (savedEarnings) {
        setEarnings(JSON.parse(savedEarnings))
      }

      const savedHistory = localStorage.getItem(`driver_history_${user.id}`)
      if (savedHistory) {
        setRideHistory(JSON.parse(savedHistory))
      }

      const savedStats = localStorage.getItem(`driver_stats_${user.id}`)
      if (savedStats) {
        setDriverStats(JSON.parse(savedStats))
      }

      const savedStatus = localStorage.getItem(`driver_online_${user.id}`)
      if (savedStatus) {
        setIsOnline(JSON.parse(savedStatus))
      }

      // Load current ride if exists
      const savedRide = localStorage.getItem(`driver_current_ride_${user.id}`)
      if (savedRide) {
        setCurrentRide(JSON.parse(savedRide))
      }

      const interval = setInterval(() => {
        // Sync ride requests
        const requests = localStorage.getItem(`driver_requests_${user.id}`)
        if (requests) {
          setRideRequests(JSON.parse(requests))
        }

        // Sync current ride
        const currentRideData = localStorage.getItem(`driver_current_ride_${user.id}`)
        if (currentRideData) {
          setCurrentRide(JSON.parse(currentRideData))
        } else {
          setCurrentRide(null)
        }

        // Update earnings
        const earningsData = localStorage.getItem(`driver_earnings_${user.id}`)
        if (earningsData) {
          setEarnings(JSON.parse(earningsData))
        }
      }, 2000)

      return () => clearInterval(interval)
    }
  }, [user])

  const toggleOnlineStatus = () => {
    const newStatus = !isOnline
    setIsOnline(newStatus)
    localStorage.setItem(`driver_online_${user.id}`, JSON.stringify(newStatus))

    if (!newStatus) {
      // Clear ride requests when going offline
      setRideRequests([])
      localStorage.removeItem(`driver_requests_${user.id}`)
    }

    // Update global online drivers list
    const onlineDrivers = JSON.parse(localStorage.getItem("online_drivers") || "[]")
    if (newStatus) {
      const driverData = {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        isOnline: true,
        currentRide: currentRide,
        lastUpdate: new Date().toISOString(),
      }
      const updatedDrivers = onlineDrivers.filter((d) => d.id !== user.id)
      updatedDrivers.push(driverData)
      localStorage.setItem("online_drivers", JSON.stringify(updatedDrivers))
    } else {
      const updatedDrivers = onlineDrivers.filter((d) => d.id !== user.id)
      localStorage.setItem("online_drivers", JSON.stringify(updatedDrivers))
    }
  }

  const acceptRideRequest = (requestId) => {
    const request = rideRequests.find((r) => r.id === requestId)
    if (!request) return false

    const ride = {
      ...request,
      driverId: user.id,
      driverName: user.name,
      status: "accepted",
      acceptedAt: new Date().toISOString(),
    }

    setCurrentRide(ride)
    localStorage.setItem(`driver_current_ride_${user.id}`, JSON.stringify(ride))

    // Remove from requests
    const updatedRequests = rideRequests.filter((r) => r.id !== requestId)
    setRideRequests(updatedRequests)
    localStorage.setItem(`driver_requests_${user.id}`, JSON.stringify(updatedRequests))

    const globalBookings = JSON.parse(localStorage.getItem("global_bookings") || "[]")
    const updatedBookings = globalBookings.map((booking) => {
      if (booking.id === requestId) {
        return {
          ...booking,
          status: "accepted",
          driverId: user.id,
          driverName: user.name,
          acceptedAt: new Date().toISOString(),
        }
      }
      return booking
    })
    localStorage.setItem("global_bookings", JSON.stringify(updatedBookings))

    // Update customer's booking
    if (request.customerId) {
      const updatedRide = { ...ride, userId: request.customerId }
      localStorage.setItem(`current_booking_${request.customerId}`, JSON.stringify(updatedRide))
    }

    return true
  }

  const declineRideRequest = (requestId) => {
    const updatedRequests = rideRequests.filter((r) => r.id !== requestId)
    setRideRequests(updatedRequests)
    localStorage.setItem(`driver_requests_${user.id}`, JSON.stringify(updatedRequests))
    return true
  }

  const startRide = () => {
    if (!currentRide) return false

    const updatedRide = {
      ...currentRide,
      status: "in-progress",
      startedAt: new Date().toISOString(),
    }

    setCurrentRide(updatedRide)
    localStorage.setItem(`driver_current_ride_${user.id}`, JSON.stringify(updatedRide))

    if (currentRide.customerId) {
      localStorage.setItem(`current_booking_${currentRide.customerId}`, JSON.stringify(updatedRide))
    }

    return true
  }

  const completeRide = (customerRating = 5) => {
    if (!currentRide) return false

    const completedRide = {
      ...currentRide,
      status: "completed",
      completedAt: new Date().toISOString(),
      customerRating,
    }

    // Update earnings
    const newEarnings = {
      today: earnings.today + currentRide.estimatedFare,
      week: earnings.week + currentRide.estimatedFare,
      month: earnings.month + currentRide.estimatedFare,
      total: earnings.total + currentRide.estimatedFare,
    }
    setEarnings(newEarnings)
    localStorage.setItem(`driver_earnings_${user.id}`, JSON.stringify(newEarnings))

    // Update stats
    const newStats = {
      ...driverStats,
      totalRides: driverStats.totalRides + 1,
    }
    setDriverStats(newStats)
    localStorage.setItem(`driver_stats_${user.id}`, JSON.stringify(newStats))

    // Add to history
    const updatedHistory = [completedRide, ...rideHistory]
    setRideHistory(updatedHistory)
    localStorage.setItem(`driver_history_${user.id}`, JSON.stringify(updatedHistory))

    if (currentRide.customerId) {
      const customerHistory = JSON.parse(localStorage.getItem(`booking_history_${currentRide.customerId}`) || "[]")
      const updatedCustomerHistory = [completedRide, ...customerHistory]
      localStorage.setItem(`booking_history_${currentRide.customerId}`, JSON.stringify(updatedCustomerHistory))
      localStorage.removeItem(`current_booking_${currentRide.customerId}`)
    }

    // Clear current ride
    setCurrentRide(null)
    localStorage.removeItem(`driver_current_ride_${user.id}`)
    return true
  }

  const cancelRide = () => {
    if (!currentRide) return false

    const cancelledRide = {
      ...currentRide,
      status: "cancelled",
      cancelledAt: new Date().toISOString(),
    }

    // Add to history
    const updatedHistory = [cancelledRide, ...rideHistory]
    setRideHistory(updatedHistory)
    localStorage.setItem(`driver_history_${user.id}`, JSON.stringify(updatedHistory))

    if (currentRide.customerId) {
      const customerHistory = JSON.parse(localStorage.getItem(`booking_history_${currentRide.customerId}`) || "[]")
      const updatedCustomerHistory = [cancelledRide, ...customerHistory]
      localStorage.setItem(`booking_history_${currentRide.customerId}`, JSON.stringify(updatedCustomerHistory))
      localStorage.removeItem(`current_booking_${currentRide.customerId}`)
    }

    // Clear current ride
    setCurrentRide(null)
    localStorage.removeItem(`driver_current_ride_${user.id}`)
    return true
  }

  const value = {
    isOnline,
    currentRide,
    rideRequests,
    earnings,
    rideHistory,
    driverStats,
    toggleOnlineStatus,
    acceptRideRequest,
    declineRideRequest,
    startRide,
    completeRide,
    cancelRide,
  }

  return <DriverContext.Provider value={value}>{children}</DriverContext.Provider>
}
