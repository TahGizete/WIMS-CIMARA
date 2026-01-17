"use client"

import { useState, useCallback } from "react"
import type { User } from "@/lib/types"
import { store } from "@/lib/store"

export function useAuth() {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const login = useCallback((email: string, password: string) => {
    setIsLoading(true)
    try {
      const user = store.users.authenticate(email, password)
      if (user) {
        setCurrentUser(user)
        localStorage.setItem("currentUser", JSON.stringify(user))
        return { success: true, user }
      }
      return { success: false, error: "Invalid credentials" }
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(() => {
    setCurrentUser(null)
    localStorage.removeItem("currentUser")
  }, [])

  return { currentUser, isLoading, login, logout }
}
