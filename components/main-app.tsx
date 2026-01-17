"use client"

import { useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import type { User } from "@/lib/types"
import { Sidebar } from "@/components/layout/sidebar"
import DashboardPage from "@/app/dashboard/page"
import InventoryPage from "@/app/inventory/page"
import WithdrawalsPage from "@/app/withdrawals/page"
import ReportsPage from "@/app/reports/page"

interface MainAppProps {
  user: User
  onLogout: () => void
}

export function MainApp({ user, onLogout }: MainAppProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const handleLogout = () => {
    onLogout()
    localStorage.removeItem("currentUser")
    router.push("/")
  }

  const renderPage = () => {
    if (pathname === "/dashboard" || pathname === "/") {
      return <DashboardPage />
    }
    if (pathname === "/inventory") {
      return <InventoryPage />
    }
    if (pathname === "/withdrawals") {
      return <WithdrawalsPage />
    }
    if (pathname === "/reports") {
      return <ReportsPage />
    }
    return <DashboardPage />
  }

  return (
    <div className="flex h-screen">
      {sidebarOpen && <Sidebar user={user} onLogout={handleLogout} />}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-auto">{renderPage()}</div>
      </div>
    </div>
  )
}
