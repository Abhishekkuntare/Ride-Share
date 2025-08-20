"use client"

import { createContext, useContext, useState, useEffect } from "react"

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in on app start
    const savedUser = localStorage.getItem("uber_user")
    if (savedUser) {
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const login = (email, password) => {
    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem("uber_users") || "[]")
    const foundUser = users.find((u) => u.email === email && u.password === password)

    if (foundUser) {
      const userWithoutPassword = { ...foundUser }
      delete userWithoutPassword.password
      setUser(userWithoutPassword)
      localStorage.setItem("uber_user", JSON.stringify(userWithoutPassword))
      return { success: true }
    }

    return { success: false, error: "Invalid email or password" }
  }

  const signup = (userData) => {
    // Get existing users
    const users = JSON.parse(localStorage.getItem("uber_users") || "[]")

    // Check if user already exists
    if (users.find((u) => u.email === userData.email)) {
      return { success: false, error: "User already exists" }
    }

    // Create new user with ID
    const newUser = {
      id: Date.now().toString(),
      ...userData,
      createdAt: new Date().toISOString(),
      rides: [],
      earnings: userData.role === "driver" ? 0 : undefined,
    }

    // Save to users array
    users.push(newUser)
    localStorage.setItem("uber_users", JSON.stringify(users))

    if (userData.role === "driver") {
      const availableDrivers = JSON.parse(localStorage.getItem("available_drivers") || "[]")

      // Vehicle options for variety
      const vehicleOptions = [
        {
          type: "UberX",
          vehicle: "Toyota Camry",
          baseFare: 12,
          perKmRate: 1.5,
          description: "Affordable, everyday rides",
        },
        {
          type: "UberX",
          vehicle: "Honda Civic",
          baseFare: 12,
          perKmRate: 1.5,
          description: "Affordable, everyday rides",
        },
        {
          type: "Comfort",
          vehicle: "Honda Accord",
          baseFare: 18,
          perKmRate: 2.0,
          description: "Newer cars with extra legroom",
        },
        {
          type: "Comfort",
          vehicle: "Nissan Altima",
          baseFare: 18,
          perKmRate: 2.0,
          description: "Newer cars with extra legroom",
        },
        {
          type: "Premium",
          vehicle: "BMW 3 Series",
          baseFare: 25,
          perKmRate: 3.0,
          description: "High-end cars for a premium experience",
        },
        {
          type: "Premium",
          vehicle: "Mercedes C-Class",
          baseFare: 25,
          perKmRate: 3.0,
          description: "High-end cars for a premium experience",
        },
      ]

      const randomVehicle = vehicleOptions[Math.floor(Math.random() * vehicleOptions.length)]

      const driverData = {
        id: `driver_${newUser.id}`,
        type: randomVehicle.type,
        driver: newUser.name,
        rating: (4.2 + Math.random() * 0.8).toFixed(1), // Random rating between 4.2-5.0
        vehicle: randomVehicle.vehicle,
        plateNumber: `${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}-${Math.floor(Math.random() * 900) + 100}`,
        estimatedArrival: Math.floor(Math.random() * 15) + 3,
        baseFare: randomVehicle.baseFare,
        perKmRate: randomVehicle.perKmRate,
        description: randomVehicle.description,
        isOnline: true,
        location: {
          lat: 40.7128 + (Math.random() - 0.5) * 0.1,
          lng: -74.006 + (Math.random() - 0.5) * 0.1,
          address: "New York, NY",
        },
        phone: newUser.phone,
        email: newUser.email,
        userId: newUser.id,
        isRegistered: true, // Mark as newly registered
      }
      availableDrivers.push(driverData)
      localStorage.setItem("available_drivers", JSON.stringify(availableDrivers))
    }

    // Log user in
    const userWithoutPassword = { ...newUser }
    delete userWithoutPassword.password
    setUser(userWithoutPassword)
    localStorage.setItem("uber_user", JSON.stringify(userWithoutPassword))

    return { success: true }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("uber_user")
  }

  const value = {
    user,
    login,
    signup,
    logout,
    loading,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
