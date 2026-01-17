"use client"

import { useState, useEffect } from "react"
import type { User, Withdrawal, InventoryItem } from "@/lib/types"
import { store } from "@/lib/store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/page-header"
import { Download, FileText } from "lucide-react"

interface ReportRow {
  sn: string
  itemName: string
  totalStock: number
  quantityWithdrawn: number
  remainingStock: number
  receiver: string
  sender: string
  date: string
}

export default function ReportsPage() {
  const [user, setUser] = useState<User | null>(null)
  const [weeklyData, setWeeklyData] = useState<Withdrawal[]>([])
  const [reportRows, setReportRows] = useState<ReportRow[]>([])
  const [startDate, setStartDate] = useState<string>("")
  const [endDate, setEndDate] = useState<string>("")

  const calculateReportData = (withdrawals: Withdrawal[], inventory: InventoryItem[]) => {
    return withdrawals.map((withdrawal) => {
      const item = inventory.find((i) => i.sn === withdrawal.sn)
      const totalStock = item?.quantity || 0
      const remainingStock = totalStock - withdrawal.quantityRemoved

      return {
        sn: withdrawal.sn,
        itemName: withdrawal.itemName,
        totalStock,
        quantityWithdrawn: withdrawal.quantityRemoved,
        remainingStock,
        receiver: withdrawal.receiver,
        sender: withdrawal.sender,
        date: new Date(withdrawal.date).toLocaleDateString(),
      }
    })
  }

  const calculateItemTotals = () => {
    const itemTotals = new Map<
      string,
      { itemName: string; totalStock: number; totalWithdrawn: number; totalRemaining: number }
    >()

    reportRows.forEach((row) => {
      if (!itemTotals.has(row.sn)) {
        itemTotals.set(row.sn, {
          itemName: row.itemName,
          totalStock: row.totalStock,
          totalWithdrawn: 0,
          totalRemaining: 0,
        })
      }

      const current = itemTotals.get(row.sn)!
      current.totalWithdrawn += row.quantityWithdrawn
      current.totalRemaining = current.totalStock - current.totalWithdrawn
    })

    return Array.from(itemTotals.values())
  }

  useEffect(() => {
    const currentUser = localStorage.getItem("currentUser")
    if (currentUser) {
      const parsed = JSON.parse(currentUser)
      setUser(parsed)

      const now = new Date()
      const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      setStartDate(weekStart.toISOString().split("T")[0])
      setEndDate(now.toISOString().split("T")[0])

      const allWithdrawals = store.withdrawals
        .getAll()
        .filter((w) => w.siteName === parsed.siteName && new Date(w.date) >= weekStart && new Date(w.date) <= now)

      setWeeklyData(allWithdrawals)
      const rows = calculateReportData(allWithdrawals, store.inventory.getAll())
      setReportRows(rows)
    }
  }, [])

  const generatePDF = () => {
    const element = document.getElementById("report-content")
    if (!element) return

    const printWindow = window.open("", "", "height=600,width=800")
    if (!printWindow) return

    const htmlContent = element.innerHTML
    printWindow.document.write(`
      <html>
        <head>
          <title>Weekly Report ${startDate} to ${endDate}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; font-weight: bold; }
            .header { text-align: center; margin-bottom: 20px; }
            .summary-section { margin-top: 30px; }
          </style>
        </head>
        <body>
          ${htmlContent}
          <script>
            window.print();
            window.close();
          </script>
        </body>
      </html>
    `)
    printWindow.document.close()
  }

  const generateWord = () => {
    const htmlContent = document.getElementById("report-content")?.innerHTML || ""
    const doc = `
      <html>
        <head>
          <meta charset="UTF-8">
          <title>Weekly Inventory Report</title>
        </head>
        <body>
          ${htmlContent}
        </body>
      </html>
    `

    const blob = new Blob([doc], { type: "application/msword" })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `weekly-report-${startDate}-to-${endDate}.doc`
    link.click()
  }

  const generateExcel = () => {
    let csvContent = "data:text/csv;charset=utf-8,"
    csvContent += "WEEKLY INVENTORY REPORT\n"
    csvContent += `Period: ${new Date(startDate).toLocaleDateString()} to ${new Date(endDate).toLocaleDateString()}\n`
    csvContent += `Site: ${user?.siteName}\n\n`
    csvContent += "SN,Item Name,Total Stock,Quantity Withdrawn,Remaining Stock,Receiver,Sender,Date\n"

    reportRows.forEach((row) => {
      csvContent += `"${row.sn}","${row.itemName}",${row.totalStock},${row.quantityWithdrawn},${row.remainingStock},"${row.receiver}","${row.sender}","${row.date}"\n`
    })

    csvContent += "\n\nITEM SUMMARY - Total Remaining Stock\n"
    csvContent += "SN,Item Name,Total Stock,Total Withdrawn,Total Remaining\n"

    calculateItemTotals().forEach((item) => {
      csvContent += `"${item.itemName}","${item.itemName}",${item.totalStock},${item.totalWithdrawn},${item.totalRemaining}\n`
    })

    csvContent += `\nTotal Withdrawal Records: ${reportRows.length}\n`
    csvContent += `Report Generated: ${new Date().toLocaleString()}\n`

    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", `weekly-report-${startDate}-to-${endDate}.csv`)
    link.click()
  }

  const handleLoadReport = () => {
    if (startDate && endDate) {
      const data = store.withdrawals
        .getAll()
        .filter(
          (w) =>
            w.siteName === user?.siteName &&
            new Date(w.date) >= new Date(startDate) &&
            new Date(w.date) <= new Date(endDate),
        )
      setWeeklyData(data)
      const rows = calculateReportData(data, store.inventory.getAll())
      setReportRows(rows)
    }
  }

  const itemTotals = calculateItemTotals()

  return (
    <>
      <PageHeader />
      <div className="min-h-screen bg-background">
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Weekly Reports</h1>
            <p className="text-muted-foreground mt-2">Generate and export inventory withdrawal reports</p>
          </div>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Report Date Range</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 items-end flex-wrap">
                <div>
                  <label className="text-sm font-medium">From</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="mt-1 px-3 py-2 border border-input rounded-md"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">To</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1 px-3 py-2 border border-input rounded-md"
                  />
                </div>
                <Button onClick={handleLoadReport}>Load Report</Button>
              </div>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Export Report</CardTitle>
              <CardDescription>Download your report in your preferred format</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-3 flex-wrap">
                <Button onClick={generatePDF} variant="outline" className="gap-2 bg-transparent">
                  <FileText size={18} />
                  Download as PDF
                </Button>
                <Button onClick={generateWord} variant="outline" className="gap-2 bg-transparent">
                  <FileText size={18} />
                  Download as Word (.doc)
                </Button>
                <Button onClick={generateExcel} variant="outline" className="gap-2 bg-transparent">
                  <Download size={18} />
                  Download as Excel (.csv)
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Report Preview</CardTitle>
              <CardDescription>
                {reportRows.length} items withdrawn from {new Date(startDate).toLocaleDateString()} to{" "}
                {new Date(endDate).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div id="report-content" className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold">WEEKLY INVENTORY REPORT</h2>
                  <p className="text-muted-foreground">
                    {new Date(startDate).toLocaleDateString()} to {new Date(endDate).toLocaleDateString()}
                  </p>
                  <p className="text-muted-foreground">Site: {user?.siteName}</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="bg-muted">
                        <th className="border p-2 text-left">SN</th>
                        <th className="border p-2 text-left">Item Name</th>
                        <th className="border p-2 text-center">Total Stock</th>
                        <th className="border p-2 text-center">Qty Withdrawn</th>
                        <th className="border p-2 text-center">Remaining Stock</th>
                        <th className="border p-2 text-left">Receiver</th>
                        <th className="border p-2 text-left">Sender</th>
                        <th className="border p-2 text-left">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reportRows.map((row, idx) => (
                        <tr key={idx} className="border-b hover:bg-muted/50">
                          <td className="border p-2">{row.sn}</td>
                          <td className="border p-2">{row.itemName}</td>
                          <td className="border p-2 text-center font-medium">{row.totalStock}</td>
                          <td className="border p-2 text-center text-red-600 font-medium">-{row.quantityWithdrawn}</td>
                          <td className="border p-2 text-center font-bold text-blue-600">{row.remainingStock}</td>
                          <td className="border p-2">{row.receiver}</td>
                          <td className="border p-2">{row.sender}</td>
                          <td className="border p-2">{row.date}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {reportRows.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No withdrawals in the selected date range</p>
                )}

                {reportRows.length > 0 && itemTotals.length > 0 && (
                  <div className="summary-section mt-8 pt-6 border-t">
                    <h3 className="text-lg font-bold mb-4">ITEM SUMMARY - Total Remaining Stock</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse text-sm">
                        <thead>
                          <tr className="bg-muted">
                            <th className="border p-2 text-left">Item Name</th>
                            <th className="border p-2 text-center">Total Stock</th>
                            <th className="border p-2 text-center">Total Withdrawn</th>
                            <th className="border p-2 text-center">Total Remaining</th>
                          </tr>
                        </thead>
                        <tbody>
                          {itemTotals.map((item, idx) => (
                            <tr key={idx} className="border-b hover:bg-muted/50">
                              <td className="border p-2 font-medium">{item.itemName}</td>
                              <td className="border p-2 text-center">{item.totalStock}</td>
                              <td className="border p-2 text-center text-red-600 font-medium">
                                -{item.totalWithdrawn}
                              </td>
                              <td className="border p-2 text-center font-bold text-green-600">{item.totalRemaining}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {reportRows.length > 0 && (
                  <div className="mt-6 pt-4 border-t">
                    <p className="font-bold">Total Withdrawal Records: {reportRows.length}</p>
                    <p className="text-sm text-muted-foreground">Report Generated: {new Date().toLocaleString()}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
