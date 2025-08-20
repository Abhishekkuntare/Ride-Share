"use client"

import { createContext, useContext, useState, useEffect } from "react"
import { useAuth } from "@/components/auth/auth-context"

const BookingManagerContext = createContext()

export const useBookingManager = () => {
  const context = useContext(BookingManagerContext)
  if (!context) {
    throw new Error("useBookingManager must be used within a BookingManagerProvider")
  }
  return context
}

export const BookingManagerProvider = ({ children }) => {
  const { user } = useAuth()
  const [globalBookings, setGlobalBookings] = useState([])
  const [onlineDrivers, setOnlineDrivers] = useState([])
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    // Load global bookings from localStorage
    const savedBookings = localStorage.getItem("global_bookings")
    if (savedBookings) {
      setGlobalBookings(JSON.parse(savedBookings))
    }

    // Load online drivers status
    const savedDrivers = localStorage.getItem("online_drivers")
    if (savedDrivers) {
      setOnlineDrivers(JSON.parse(savedDrivers))
    }

    // Simulate real-time updates
    const interval = setInterval(() => {
      syncBookingStates()
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  const syncBookingStates = () => {
    // Sync booking states between customers and drivers
    const allUsers = JSON.parse(localStorage.getItem("uber_users") || "[]")
    const updatedBookings = []
    const updatedDrivers = []

    allUsers.forEach((userData) => {
      if (userData.role === "driver") {
        const driverStatus = localStorage.getItem(`driver_online_${userData.id}`)
        const currentRide = localStorage.getItem(`driver_current_ride_${userData.id}`)

        if (driverStatus && JSON.parse(driverStatus)) {
          updatedDrivers.push({
            id: userData.id,
            name: userData.name,
            email: userData.email,
            phone: userData.phone,
            isOnline: true,
            currentRide: currentRide ? JSON.parse(currentRide) : null,
            lastUpdate: new Date().toISOString(),
          })
        }
      }

      // Collect all bookings
      const userBooking = localStorage.getItem(`current_booking_${userData.id}`)
      if (userBooking) {
        updatedBookings.push(JSON.parse(userBooking))
      }
    })

    setGlobalBookings(updatedBookings)
    setOnlineDrivers(updatedDrivers)
    localStorage.setItem("global_bookings", JSON.stringify(updatedBookings))
    localStorage.setItem("online_drivers", JSON.stringify(updatedDrivers))
  }

  const createBookingRequest = (bookingData) => {
    const booking = {
      id: `booking_${Date.now()}`,
      customerId: user.id,
      customerName: user.name,
      customerPhone: user.phone,
      ...bookingData,
      status: "searching",
      createdAt: new Date().toISOString(),
      requestedDrivers: [],
    }

    // Add to global bookings
    const updatedBookings = [...globalBookings, booking]
    setGlobalBookings(updatedBookings)
    localStorage.setItem("global_bookings", JSON.stringify(updatedBookings))

    // Save customer's current booking
    localStorage.setItem(`current_booking_${user.id}`, JSON.stringify(booking))

    // Notify available drivers
    notifyAvailableDrivers(booking)

    return booking
  }

  const notifyAvailableDrivers = (booking) => {
    onlineDrivers.forEach((driver) => {
      if (!driver.currentRide) {
        // Add ride request to driver's queue
        const existingRequests = JSON.parse(localStorage.getItem(`driver_requests_${driver.id}`) || "[]")
        const newRequest = {
          id: booking.id,
          customerId: booking.customerId,
          customerName: booking.customerName,
          customerRating: 4.8, // Mock rating
          pickup: booking.pickup,
          destination: booking.destination,
          distance: booking.distance || 10,
          estimatedFare: booking.estimatedFare,
          estimatedDuration: booking.estimatedDuration || 20,
          requestTime: new Date().toISOString(),
        }

        const updatedRequests = [...existingRequests, newRequest]
        localStorage.setItem(`driver_requests_${driver.id}`, JSON.stringify(updatedRequests))

        // Add notification
        addNotification({
          id: `notif_${Date.now()}_${driver.id}`,
          userId: driver.id,
          type: "ride_request",
          title: "New Ride Request",
          message: `${booking.customerName} needs a ride`,
          data: newRequest,
          createdAt: new Date().toISOString(),
        })
      }
    })
  }

  const acceptBookingRequest = (driverId, bookingId) => {
    // Update booking status
    const updatedBookings = globalBookings.map((booking) => {
      if (booking.id === bookingId) {
        return {
          ...booking,
          status: "accepted",
          driverId,
          driverName: onlineDrivers.find((d) => d.id === driverId)?.name,
          acceptedAt: new Date().toISOString(),
        }
      }
      return booking
    })

    setGlobalBookings(updatedBookings)
    localStorage.setItem("global_bookings", JSON.stringify(updatedBookings))

    // Update customer's booking
    const acceptedBooking = updatedBookings.find((b) => b.id === bookingId)
    if (acceptedBooking) {
      localStorage.setItem(`current_booking_${acceptedBooking.customerId}`, JSON.stringify(acceptedBooking))
    }

    // Clear requests from other drivers
    onlineDrivers.forEach((driver) => {
      if (driver.id !== driverId) {
        const requests = JSON.parse(localStorage.getItem(`driver_requests_${driver.id}`) || "[]")
        const filteredRequests = requests.filter((req) => req.id !== bookingId)
        localStorage.setItem(`driver_requests_${driver.id}`, JSON.stringify(filteredRequests))
      }
    })

    // Notify customer
    addNotification({
      id: `notif_${Date.now()}_${acceptedBooking.customerId}`,
      userId: acceptedBooking.customerId,
      type: "booking_accepted",
      title: "Ride Confirmed!",
      message: `${acceptedBooking.driverName} is coming to pick you up`,
      data: acceptedBooking,
      createdAt: new Date().toISOString(),
    })

    return true
  }

  const updateBookingStatus = (bookingId, status, additionalData = {}) => {
    const updatedBookings = globalBookings.map((booking) => {
      if (booking.id === bookingId) {
        const updatedBooking = {
          ...booking,
          status,
          ...additionalData,
          updatedAt: new Date().toISOString(),
        }

        // Update customer's current booking
        localStorage.setItem(`current_booking_${booking.customerId}`, JSON.stringify(updatedBooking))

        // Update driver's current ride if applicable
        if (booking.driverId) {
          localStorage.setItem(`driver_current_ride_${booking.driverId}`, JSON.stringify(updatedBooking))
        }

        return updatedBooking
      }
      return booking
    })

    setGlobalBookings(updatedBookings)
    localStorage.setItem("global_bookings", JSON.stringify(updatedBookings))

    return true
  }

  const completeBooking = (bookingId, rating = 5) => {
    const booking = globalBookings.find((b) => b.id === bookingId)
    if (!booking) return false

    const completedBooking = {
      ...booking,
      status: "completed",
      completedAt: new Date().toISOString(),
      rating,
    }

    // Remove from global active bookings
    const updatedBookings = globalBookings.filter((b) => b.id !== bookingId)
    setGlobalBookings(updatedBookings)
    localStorage.setItem("global_bookings", JSON.stringify(updatedBookings))

    // Add to customer history
    const customerHistory = JSON.parse(localStorage.getItem(`booking_history_${booking.customerId}`) || "[]")
    const updatedCustomerHistory = [completedBooking, ...customerHistory]
    localStorage.setItem(`booking_history_${booking.customerId}`, JSON.stringify(updatedCustomerHistory))

    // Add to driver history
    if (booking.driverId) {
      const driverHistory = JSON.parse(localStorage.getItem(`driver_history_${booking.driverId}`) || "[]")
      const updatedDriverHistory = [completedBooking, ...driverHistory]
      localStorage.setItem(`driver_history_${booking.driverId}`, JSON.stringify(updatedDriverHistory))

      // Update driver earnings
      const driverEarnings = JSON.parse(
        localStorage.getItem(`driver_earnings_${booking.driverId}`) || '{"today":0,"week":0,"month":0,"total":0}',
      )
      const updatedEarnings = {
        today: driverEarnings.today + booking.estimatedFare,
        week: driverEarnings.week + booking.estimatedFare,
        month: driverEarnings.month + booking.estimatedFare,
        total: driverEarnings.total + booking.estimatedFare,
      }
      localStorage.setItem(`driver_earnings_${booking.driverId}`, JSON.stringify(updatedEarnings))
    }

    // Clear current bookings
    localStorage.removeItem(`current_booking_${booking.customerId}`)
    if (booking.driverId) {
      localStorage.removeItem(`driver_current_ride_${booking.driverId}`)
    }

    // Notify both parties
    addNotification({
      id: `notif_${Date.now()}_${booking.customerId}`,
      userId: booking.customerId,
      type: "ride_completed",
      title: "Ride Completed!",
      message: "Thank you for riding with us",
      data: completedBooking,
      createdAt: new Date().toISOString(),
    })

    if (booking.driverId) {
      addNotification({
        id: `notif_${Date.now()}_${booking.driverId}`,
        userId: booking.driverId,
        type: "ride_completed",
        title: "Ride Completed!",
        message: `You earned $${booking.estimatedFare}`,
        data: completedBooking,
        createdAt: new Date().toISOString(),
      })
    }

    return true
  }

  const cancelBooking = (bookingId, cancelledBy) => {
    const booking = globalBookings.find((b) => b.id === bookingId)
    if (!booking) return false

    const cancelledBooking = {
      ...booking,
      status: "cancelled",
      cancelledAt: new Date().toISOString(),
      cancelledBy,
    }

    // Remove from global active bookings
    const updatedBookings = globalBookings.filter((b) => b.id !== bookingId)
    setGlobalBookings(updatedBookings)
    localStorage.setItem("global_bookings", JSON.stringify(updatedBookings))

    // Add to histories
    const customerHistory = JSON.parse(localStorage.getItem(`booking_history_${booking.customerId}`) || "[]")
    const updatedCustomerHistory = [cancelledBooking, ...customerHistory]
    localStorage.setItem(`booking_history_${booking.customerId}`, JSON.stringify(updatedCustomerHistory))

    if (booking.driverId) {
      const driverHistory = JSON.parse(localStorage.getItem(`driver_history_${booking.driverId}`) || "[]")
      const updatedDriverHistory = [cancelledBooking, ...driverHistory]
      localStorage.setItem(`driver_history_${booking.driverId}`, JSON.stringify(updatedDriverHistory))
    }

    // Clear current bookings
    localStorage.removeItem(`current_booking_${booking.customerId}`)
    if (booking.driverId) {
      localStorage.removeItem(`driver_current_ride_${booking.driverId}`)
    }

    // Clear driver requests
    onlineDrivers.forEach((driver) => {
      const requests = JSON.parse(localStorage.getItem(`driver_requests_${driver.id}`) || "[]")
      const filteredRequests = requests.filter((req) => req.id !== bookingId)
      localStorage.setItem(`driver_requests_${driver.id}`, JSON.stringify(filteredRequests))
    })

    return true
  }

  const addNotification = (notification) => {
    const updatedNotifications = [notification, ...notifications.slice(0, 49)] // Keep last 50
    setNotifications(updatedNotifications)
    localStorage.setItem("app_notifications", JSON.stringify(updatedNotifications))
  }

  const getNotificationsForUser = (userId) => {
    return notifications.filter((notif) => notif.userId === userId)
  }

  const markNotificationAsRead = (notificationId) => {
    const updatedNotifications = notifications.map((notif) =>
      notif.id === notificationId ? { ...notif, read: true } : notif,
    )
    setNotifications(updatedNotifications)
    localStorage.setItem("app_notifications", JSON.stringify(updatedNotifications))
  }

  const value = {
    globalBookings,
    onlineDrivers,
    notifications,
    createBookingRequest,
    acceptBookingRequest,
    updateBookingStatus,
    completeBooking,
    cancelBooking,
    getNotificationsForUser,
    markNotificationAsRead,
    syncBookingStates,
  }

  return <BookingManagerContext.Provider value={value}>{children}</BookingManagerContext.Provider>
}
