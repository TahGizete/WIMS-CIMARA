export type UserRole = "admin" | "manager" | "staff"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  siteName: string
}

export interface InventoryItem {
  id: string
  sn: string
  itemName: string
  quantity: number
  minimumStock: number
  siteName: string
  createdAt: string
  updatedAt: string
}

export interface Withdrawal {
  id: string
  sn: string
  itemName: string
  quantityRemoved: number
  receiver: string
  sender: string
  siteName: string
  date: string
  createdAt: string
  signature?: string
  siteNameReceipt?: string
}

export interface DashboardStats {
  totalItems: number
  lowStockItems: number
  totalWithdrawals: number
  thisWeekWithdrawals: number
}
