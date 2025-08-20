import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import "./globals.css"
import { AuthProvider } from "@/components/auth/auth-context"
import { BookingManagerProvider } from "@/components/booking/booking-manager"
import { BookingProvider } from "@/components/booking/booking-context"
import { DriverProvider } from "@/components/driver/driver-context"

export const metadata: Metadata = {
  title: "RideShare - Your Journey Starts Here",
  description: "Modern ride-sharing app for customers and drivers",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body>
        <AuthProvider>
          <BookingManagerProvider>
            <BookingProvider>
              <DriverProvider>{children}</DriverProvider>
            </BookingProvider>
          </BookingManagerProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
