"use client"

import { useState, useEffect } from "react"
import type { User, Withdrawal, InventoryItem } from "@/lib/types"
import { store } from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { WithdrawalDialog } from "@/components/dialogs/withdrawal-dialog"
import { Receipt } from "@/components/receipt"
import { PageHeader } from "@/components/page-header"
import { Trash2, Download } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function WithdrawalsPage() {
  const [user, setUser] = useState<User | null>(null)
  const [items, setItems] = useState<InventoryItem[]>([])
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([])
  const [selectedReceipt, setSelectedReceipt] = useState<Withdrawal | null>(null)
  const [expandedReceipts, setExpandedReceipts] = useState<string[]>([])

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser")
    if (currentUser) {
      const parsed = JSON.parse(currentUser)
      setUser(parsed)
      const siteItems = store.inventory.getBySite(parsed.siteName)
      setItems(siteItems)
      const siteWithdrawals = store.withdrawals
        .getAll()
        .filter((w) => w.siteName === parsed.siteName)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      setWithdrawals(siteWithdrawals)
    }
  }, [])

  const handleWithdraw = (data: {
    itemId: string
    quantityRemoved: number
    receiver: string
    senderName: string
    date: string
    siteName: string
    signature: string
  }) => {
    const item = items.find((i) => i.id === data.itemId)
    if (item && user) {
      const newQuantity = item.quantity - data.quantityRemoved
      store.inventory.update(data.itemId, { quantity: newQuantity })

      const withdrawal = store.withdrawals.add({
        sn: item.sn,
        itemName: item.itemName,
        quantityRemoved: data.quantityRemoved,
        receiver: data.receiver,
        sender: data.senderName,
        siteName: data.siteName,
        date: data.date,
        signature: data.signature,
        siteNameReceipt: data.siteName,
      })

      setItems(items.map((i) => (i.id === data.itemId ? { ...i, quantity: newQuantity } : i)))
      setWithdrawals([withdrawal, ...withdrawals])
      setSelectedReceipt(withdrawal)
      setExpandedReceipts([withdrawal.id])
    }
  }

  const handleDeleteWithdrawal = (id: string) => {
    if (confirm("Delete this withdrawal record?")) {
      const withdrawal = withdrawals.find((w) => w.id === id)
      if (withdrawal) {
        const item = items.find((i) => i.sn === withdrawal.sn)
        if (item) {
          const restoredQuantity = item.quantity + withdrawal.quantityRemoved
          store.inventory.update(item.id, { quantity: restoredQuantity })
          setItems(items.map((i) => (i.id === item.id ? { ...i, quantity: restoredQuantity } : i)))
        }
      }
      setWithdrawals(withdrawals.filter((w) => w.id !== id))
      setExpandedReceipts(expandedReceipts.filter((rid) => rid !== id))
    }
  }

  const toggleReceiptExpanded = (id: string) => {
    setExpandedReceipts((prev) => (prev.includes(id) ? prev.filter((rid) => rid !== id) : [...prev, id]))
  }

  return (
    <>
      <PageHeader />
      <div className="min-h-screen bg-background">
        <div className="p-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Record Withdrawals</h1>
              <p className="text-muted-foreground mt-2">Remove items from inventory and generate receipts</p>
            </div>
            <WithdrawalDialog items={items} sender={user?.name || "Unknown"} onWithdraw={handleWithdraw} />
          </div>

          {selectedReceipt && (
            <Card className="mb-8 border-green-200 bg-green-50 dark:bg-green-950 dark:border-green-800">
              <CardHeader>
                <CardTitle className="text-green-900 dark:text-green-100">Latest Receipt Generated</CardTitle>
              </CardHeader>
              <CardContent>
                <Receipt withdrawal={selectedReceipt} showDownloadButton={true} />
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Withdrawal Records</CardTitle>
              <CardDescription>All withdrawals for {user?.siteName}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {withdrawals.map((withdrawal) => (
                  <div key={withdrawal.id} className="border rounded-lg overflow-hidden">
                    <div className="flex items-start justify-between p-4 bg-gray-50 dark:bg-gray-900">
                      <div className="flex-1">
                        <div className="flex items-center gap-4">
                          <div>
                            <p className="font-bold text-foreground">{withdrawal.itemName}</p>
                            <p className="text-sm text-muted-foreground">SN: {withdrawal.sn}</p>
                          </div>
                          <div className="ml-auto text-right">
                            <p className="font-bold">{withdrawal.quantityRemoved} units removed</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(withdrawal.date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
                          <div>
                            <p className="text-muted-foreground">Receiver</p>
                            <p className="font-medium">{withdrawal.receiver}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Sender</p>
                            <p className="font-medium">{withdrawal.sender}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 ml-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleReceiptExpanded(withdrawal.id)}
                          className="gap-2"
                        >
                          <Download size={16} />
                          View Receipt
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteWithdrawal(withdrawal.id)}>
                          <Trash2 size={16} className="text-destructive" />
                        </Button>
                      </div>
                    </div>

                    {expandedReceipts.includes(withdrawal.id) && (
                      <div className="p-4 bg-white dark:bg-gray-950 border-t">
                        <Receipt withdrawal={withdrawal} showDownloadButton={true} />
                      </div>
                    )}
                  </div>
                ))}

                {withdrawals.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No withdrawals recorded yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
