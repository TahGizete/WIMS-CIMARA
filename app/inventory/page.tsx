"use client"

import { useState, useEffect } from "react"
import type { User, InventoryItem } from "@/lib/types"
import { store } from "@/lib/store"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AddItemDialog } from "@/components/dialogs/add-item-dialog"
import { PageHeader } from "@/components/page-header"
import { Trash2, Edit2 } from "lucide-react"

export default function InventoryPage() {
  const [user, setUser] = useState<User | null>(null)
  const [items, setItems] = useState<InventoryItem[]>([])
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser")
    if (currentUser) {
      const parsed = JSON.parse(currentUser)
      setUser(parsed)
      const siteItems = store.inventory.getBySite(parsed.siteName)
      setItems(siteItems)
    }
  }, [])

  const handleAddItem = (newItem: Omit<InventoryItem, "id" | "createdAt" | "updatedAt" | "siteName">) => {
    if (user) {
      const added = store.inventory.add({
        ...newItem,
        siteName: user.siteName,
      })
      setItems([...items, added])
    }
  }

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this item?")) {
      setItems(items.filter((i) => i.id !== id))
    }
  }

  const filteredItems = items.filter(
    (item) =>
      item.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sn.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <>
      <PageHeader />
      <div className="min-h-screen bg-background">
        <div className="p-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Manage Inventory</h1>
              <p className="text-muted-foreground mt-2">Add, edit, and manage your inventory items</p>
            </div>
            <AddItemDialog onAdd={handleAddItem} siteName={user?.siteName || ""} />
          </div>

          <Card className="mb-6">
            <CardContent className="pt-6">
              <Input
                placeholder="Search by item name or serial number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </CardContent>
          </Card>

          <div className="space-y-4">
            {filteredItems.map((item) => (
              <Card key={item.id}>
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-foreground">{item.itemName}</h3>
                      <p className="text-sm text-muted-foreground mt-1">Serial Number: {item.sn}</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                        <div>
                          <p className="text-xs font-medium text-muted-foreground">In Stock</p>
                          <p className="text-2xl font-bold text-foreground">{item.quantity}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-muted-foreground">Minimum Stock</p>
                          <p className="text-2xl font-bold text-foreground">{item.minimumStock}</p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-muted-foreground">Status</p>
                          <p
                            className={`text-sm font-bold ${item.quantity <= item.minimumStock ? "text-destructive" : "text-green-600"}`}
                          >
                            {item.quantity <= item.minimumStock ? "Low Stock" : "OK"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-muted-foreground">Last Updated</p>
                          <p className="text-sm text-foreground">{new Date(item.updatedAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button variant="ghost" size="sm" disabled>
                        <Edit2 size={16} />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)}>
                        <Trash2 size={16} className="text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredItems.length === 0 && (
              <Card>
                <CardContent className="pt-6">
                  <p className="text-center text-muted-foreground py-8">
                    No items found. Add your first item to get started.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
