"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { InventoryItem } from "@/lib/types"
import { FileText } from "lucide-react"

interface WithdrawalDialogProps {
  items: InventoryItem[]
  sender: string
  onWithdraw: (data: {
    itemId: string
    quantityRemoved: number
    receiver: string
    senderName: string
    date: string
    siteName: string
    signature: string
  }) => void
}

export function WithdrawalDialog({ items, sender, onWithdraw }: WithdrawalDialogProps) {
  const [open, setOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<string>("")
  const [quantity, setQuantity] = useState("")
  const [receiver, setReceiver] = useState("")
  const [senderName, setSenderName] = useState(sender)
  const [date, setDate] = useState(new Date().toISOString().split("T")[0])
  const [siteName, setSiteName] = useState("")
  const [signature, setSignature] = useState("")

  const selectedItemData = items.find((i) => i.id === selectedItem)
  const availableQuantity = selectedItemData?.quantity || 0

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!selectedItem || !quantity || !receiver || !senderName || !siteName || !signature) {
      alert("Please fill in all fields")
      return
    }

    const qty = Number.parseInt(quantity)
    if (qty <= 0 || qty > availableQuantity) {
      alert(`Please enter a quantity between 1 and ${availableQuantity}`)
      return
    }

    onWithdraw({
      itemId: selectedItem,
      quantityRemoved: qty,
      receiver,
      senderName,
      date,
      siteName,
      signature,
    })

    setSelectedItem("")
    setQuantity("")
    setReceiver("")
    setSenderName(sender)
    setDate(new Date().toISOString().split("T")[0])
    setSiteName("")
    setSignature("")
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" gap-2>
          <FileText size={18} />
          Record Withdrawal
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Record Item Withdrawal</DialogTitle>
          <DialogDescription>Remove items from inventory and generate receipt</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Item</label>
            <Select value={selectedItem} onValueChange={setSelectedItem}>
              <SelectTrigger>
                <SelectValue placeholder="Choose an item" />
              </SelectTrigger>
              <SelectContent>
                {items.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    {item.sn} - {item.itemName} (Available: {item.quantity})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Quantity ({availableQuantity} available)</label>
            <Input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="0"
              max={availableQuantity}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Receiver Name</label>
            <Input value={receiver} onChange={(e) => setReceiver(e.target.value)} placeholder="Full name of receiver" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Sender Name (Logistician)</label>
            <Input
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Your name as the sender"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Site Name</label>
            <Input value={siteName} onChange={(e) => setSiteName(e.target.value)} placeholder="Enter site name" />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Date</label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Signature (Type your name to confirm)</label>
            <Input
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
              placeholder="Type your full name as signature"
            />
            <p className="text-xs text-muted-foreground">Sign to confirm equipment supplied</p>
          </div>

          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Record & Generate Receipt</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
