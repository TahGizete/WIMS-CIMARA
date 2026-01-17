"use client"

import { useState, useEffect } from "react"
import type { User } from "@/lib/types"
import { LoginForm } from "@/components/login-form"
import { MainApp } from "@/components/main-app"

export default function Home() {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem("currentUser")
    if (stored) {
      setCurrentUser(JSON.parse(stored))
    }
    setIsLoading(false)
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  return currentUser ? (
    <MainApp user={currentUser} onLogout={() => setCurrentUser(null)} />
  ) : (
    <LoginForm onSuccess={setCurrentUser} />
  )
}
