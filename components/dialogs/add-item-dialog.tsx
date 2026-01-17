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
import { Plus } from "lucide-react"

interface AddItemDialogProps {
  onAdd: (item: { sn: string; itemName: string; quantity: number; minimumStock: number }) => void
  siteName: string
}

export function AddItemDialog({ onAdd, siteName }: AddItemDialogProps) {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    sn: "",
    itemName: "",
    quantity: "",
    minimumStock: "",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.sn || !formData.itemName || !formData.quantity || !formData.minimumStock) {
      alert("Please fill in all fields")
      return
    }

    onAdd({
      sn: formData.sn,
      itemName: formData.itemName,
      quantity: Number.parseInt(formData.quantity),
      minimumStock: Number.parseInt(formData.minimumStock),
    })

    setFormData({ sn: "", itemName: "", quantity: "", minimumStock: "" })
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button gap-2>
          <Plus size={18} />
          Add Item
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Item</DialogTitle>
          <DialogDescription>Add a new item to your inventory</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Serial Number (SN)</label>
            <Input
              value={formData.sn}
              onChange={(e) => setFormData({ ...formData, sn: e.target.value })}
              placeholder="e.g., SN001"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Item Name</label>
            <Input
              value={formData.itemName}
              onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
              placeholder="e.g., Laptop Dell"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Quantity</label>
              <Input
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                placeholder="0"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Minimum Stock</label>
              <Input
                type="number"
                value={formData.minimumStock}
                onChange={(e) => setFormData({ ...formData, minimumStock: e.target.value })}
                placeholder="0"
              />
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Item</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
