"use client"

import type { InventoryItem, Withdrawal, User } from "./types"

// In-memory storage for demo
const users: User[] = [
  { id: "1", email: "admin@company.com", name: "Admin User", role: "admin", siteName: "Main Site" },
  { id: "2", email: "manager@company.com", name: "Manager User", role: "manager", siteName: "Main Site" },
  { id: "3", email: "staff@company.com", name: "Staff User", role: "staff", siteName: "Main Site" },
]

const inventory: InventoryItem[] = [
  {
    id: "1",
    sn: "SN001",
    itemName: "Laptop Dell",
    quantity: 5,
    minimumStock: 2,
    siteName: "Main Site",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "2",
    sn: "SN002",
    itemName: "Office Chair",
    quantity: 15,
    minimumStock: 5,
    siteName: "Main Site",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "3",
    sn: "SN003",
    itemName: 'Monitor 24"',
    quantity: 3,
    minimumStock: 3,
    siteName: "Main Site",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

const withdrawals: Withdrawal[] = []

export const store = {
  users: {
    getAll: () => users,
    getById: (id: string) => users.find((u) => u.id === id),
    authenticate: (email: string, password: string) => {
      const user = users.find((u) => u.email === email)
      return user || null
    },
  },
  inventory: {
    getAll: () => inventory,
    getBySite: (siteName: string) => inventory.filter((i) => i.siteName === siteName),
    getById: (id: string) => inventory.find((i) => i.id === id),
    add: (item: Omit<InventoryItem, "id" | "createdAt" | "updatedAt">) => {
      const newItem: InventoryItem = {
        ...item,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      inventory.push(newItem)
      return newItem
    },
    update: (id: string, updates: Partial<InventoryItem>) => {
      const item = inventory.find((i) => i.id === id)
      if (item) {
        Object.assign(item, updates, { updatedAt: new Date().toISOString() })
      }
      return item
    },
  },
  withdrawals: {
    getAll: () => withdrawals,
    getByDateRange: (startDate: Date, endDate: Date) => {
      return withdrawals.filter((w) => {
        const wDate = new Date(w.date)
        return wDate >= startDate && wDate <= endDate
      })
    },
    add: (withdrawal: Omit<Withdrawal, "id" | "createdAt">) => {
      const newWithdrawal: Withdrawal = {
        ...withdrawal,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      }
      withdrawals.push(newWithdrawal)
      return newWithdrawal
    },
  },
}
