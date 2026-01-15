"use client"

import { useEffect } from "react"

export function SWRegister() {
  useEffect(() => {
    // Safely register service worker without crashing the app
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      try {
        navigator.serviceWorker
          .register("/sw.js")
          .then((registration) => {
            console.log("Service Worker registered:", registration)
          })
          .catch((error) => {
            // Silently fail - don't crash the app
            console.warn("Service Worker registration failed (non-critical):", error)
          })
      } catch (error) {
        // Catch any synchronous errors
        console.warn("Service Worker registration error (non-critical):", error)
      }
    }
  }, [])

  return null
}
