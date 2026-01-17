"use client"

import { useState, useEffect } from "react"
import type { User, DashboardStats } from "@/lib/types"
import { store } from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PageHeader } from "@/components/page-header"
import { AlertCircle, Package, TrendingDown } from "lucide-react"

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null)
  const [stats, setStats] = useState<DashboardStats>({
    totalItems: 0,
    lowStockItems: 0,
    totalWithdrawals: 0,
    thisWeekWithdrawals: 0,
  })

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser")
    if (currentUser) {
      const parsed = JSON.parse(currentUser)
      setUser(parsed)

      const items = store.inventory.getBySite(parsed.siteName)
      const lowStock = items.filter((i) => i.quantity <= i.minimumStock).length
      const allWithdrawals = store.withdrawals.getAll()

      const now = new Date()
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      const thisWeek = allWithdrawals.filter((w) => new Date(w.date) >= weekAgo)

      setStats({
        totalItems: items.length,
        lowStockItems: lowStock,
        totalWithdrawals: allWithdrawals.length,
        thisWeekWithdrawals: thisWeek.length,
      })
    }
  }, [])

  return (
    <>
      <PageHeader />
      <div className="min-h-screen bg-background">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-2">Welcome back, {user?.name}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Items</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalItems}</div>
                <p className="text-xs text-muted-foreground">in inventory</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Low Stock Alert</CardTitle>
                <AlertCircle className="h-4 w-4 text-destructive" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-destructive">{stats.lowStockItems}</div>
                <p className="text-xs text-muted-foreground">below minimum</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Withdrawals</CardTitle>
                <TrendingDown className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.totalWithdrawals}</div>
                <p className="text-xs text-muted-foreground">all time</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">This Week</CardTitle>
                <TrendingDown className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.thisWeekWithdrawals}</div>
                <p className="text-xs text-muted-foreground">withdrawals</p>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Low Stock Items</CardTitle>
              <CardDescription>Items below minimum stock threshold</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {store.inventory
                  .getBySite(user?.siteName || "")
                  .filter((i) => i.quantity <= i.minimumStock)
                  .map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-destructive/10 rounded-lg">
                      <div>
                        <p className="font-medium">{item.itemName}</p>
                        <p className="text-sm text-muted-foreground">SN: {item.sn}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-destructive">{item.quantity} units</p>
                        <p className="text-xs text-muted-foreground">Min: {item.minimumStock}</p>
                      </div>
                    </div>
                  ))}
                {store.inventory.getBySite(user?.siteName || "").filter((i) => i.quantity <= i.minimumStock).length ===
                  0 && <p className="text-center text-muted-foreground py-4">No items below minimum stock</p>}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
