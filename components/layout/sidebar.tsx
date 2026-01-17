"use client"

import type { User } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { LogOut, Package, FileText } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

interface SidebarProps {
  user: User
  onLogout: () => void
}

export function Sidebar({ user, onLogout }: SidebarProps) {
  const pathname = usePathname()

  const menuItems = [
    { href: "/dashboard", icon: Package, label: "Dashboard", roles: ["admin", "manager", "staff"] },
    { href: "/inventory", icon: Package, label: "Manage Items", roles: ["admin", "manager"] },
    { href: "/withdrawals", icon: FileText, label: "Withdrawals", roles: ["admin", "manager", "staff"] },
    { href: "/reports", icon: FileText, label: "Reports", roles: ["admin", "manager"] },
  ]

  return (
    <div className="w-64 bg-sidebar border-r border-sidebar-border h-screen flex flex-col">
      <div className="p-6 border-b border-sidebar-border">
        <h1 className="text-xl font-bold text-sidebar-foreground">Inventory</h1>
        <p className="text-sm text-sidebar-foreground/60 mt-1">{user.siteName}</p>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems
          .filter((item) => item.roles.includes(user.role))
          .map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link key={item.href} href={item.href}>
                <Button variant={isActive ? "default" : "ghost"} className="w-full justify-start gap-2">
                  <Icon size={18} />
                  {item.label}
                </Button>
              </Link>
            )
          })}
      </nav>

      <div className="p-4 border-t border-sidebar-border space-y-3">
        <div className="text-sm">
          <p className="font-medium text-sidebar-foreground">{user.name}</p>
          <p className="text-xs text-sidebar-foreground/60 capitalize">{user.role}</p>
        </div>
        <Button variant="ghost" className="w-full justify-start gap-2" onClick={onLogout}>
          <LogOut size={18} />
          Logout
        </Button>
      </div>
    </div>
  )
}
