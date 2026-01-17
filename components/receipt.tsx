"use client"

import type { Withdrawal } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"

interface ReceiptProps {
  withdrawal: Withdrawal
  showDownloadButton?: boolean
}

export function Receipt({ withdrawal, showDownloadButton = true }: ReceiptProps) {
  const handleDownloadPDF = () => {
    const element = document.getElementById(`receipt-${withdrawal.id}`)
    if (!element) return

    const printWindow = window.open("", "", "height=900,width=900")
    if (!printWindow) return

    const htmlContent = element.innerHTML
    printWindow.document.write(`
      <html>
        <head>
          <title>Receipt - ${withdrawal.sn}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: white; }
            .receipt { max-width: 700px; margin: 0 auto; padding: 30px; background: white; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 15px; }
            .logo-section { text-align: center; margin-bottom: 15px; }
            .logo { max-width: 100px; height: auto; margin: 0 auto 10px; }
            .company-name { font-size: 24px; font-weight: bold; color: #333; margin: 5px 0; }
            .slogan { font-size: 12px; color: #666; font-style: italic; margin-bottom: 15px; }
            .title { font-size: 18px; font-weight: bold; text-align: center; margin: 10px 0; }
            .section { margin-bottom: 20px; }
            .section-title { font-weight: bold; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 10px; }
            .row { display: flex; justify-content: space-between; margin-bottom: 8px; padding: 5px 0; }
            .label { font-weight: bold; color: #555; width: 45%; }
            .value { color: #333; width: 50%; text-align: right; }
            .signature-section { margin-top: 40px; }
            .signature-line { display: flex; justify-content: space-between; margin-top: 50px; }
            .signature-box { text-align: center; width: 40%; }
            .signature-box line { border-top: 1px solid #333; }
            .sig-line { border-top: 1px solid #333; width: 100%; margin-bottom: 5px; }
            .sig-label { font-size: 11px; color: #666; margin-top: 5px; }
            .note { font-size: 10px; color: #999; text-align: center; margin-top: 20px; }
            @media print {
              body { margin: 0; padding: 0; }
              .receipt { padding: 40px; }
            }
          </style>
        </head>
        <body>
          <div class="receipt">
            ${htmlContent}
          </div>
          <script>
            setTimeout(() => {
              window.print();
            }, 250);
          </script>
        </body>
      </html>
    `)
    printWindow.document.close()
  }

  return (
    <>
      <div id={`receipt-${withdrawal.id}`} className="p-8 bg-white text-black">
        <div className="text-center mb-8 border-b-2 border-gray-800 pb-6">
          <div className="mb-3 flex justify-center">
            <img src="/logo.png" alt="CIMARA Logo" className="h-20 w-20 object-contain" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">CIMARA</h2>
          <p className="text-sm text-gray-600 italic">Quality Brings Reliability</p>
          <h3 className="text-lg font-bold text-gray-800 mt-4">ITEM WITHDRAWAL RECEIPT</h3>
        </div>

        <div className="space-y-6">
          {/* Item Details Section */}
          <div className="space-y-2">
            <p className="font-bold text-gray-800 border-b border-gray-300 pb-2">ITEM DETAILS</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase">Serial Number</p>
                <p className="text-lg font-bold text-gray-900">{withdrawal.sn}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase">Item Name</p>
                <p className="text-lg font-bold text-gray-900">{withdrawal.itemName}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase">Quantity</p>
                <p className="text-lg font-bold text-gray-900">{withdrawal.quantityRemoved} units</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase">Date</p>
                <p className="text-lg font-bold text-gray-900">{new Date(withdrawal.date).toLocaleDateString()}</p>
              </div>
            </div>
          </div>

          {/* Personnel Section */}
          <div className="space-y-2">
            <p className="font-bold text-gray-800 border-b border-gray-300 pb-2">PERSONNEL</p>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-700">Receiver:</span>
                <span className="font-semibold text-gray-900">{withdrawal.receiver}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-700">Sender (Logistician):</span>
                <span className="font-semibold text-gray-900">{withdrawal.sender}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm font-medium text-gray-700">Site:</span>
                <span className="font-semibold text-gray-900">{withdrawal.siteName || withdrawal.siteNameReceipt}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4 mt-12">
            <p className="font-bold text-gray-800 border-b border-gray-300 pb-2">AUTHORIZATION</p>
            <div className="grid grid-cols-2 gap-8 mt-8">
              <div className="text-center">
                <div className="border-b border-gray-800 mb-2 h-16"></div>
                <p className="text-xs font-medium text-gray-700">Receiver Signature</p>
                <p className="text-xs text-gray-500 mt-1">Sign to confirm equipment supplied</p>
              </div>
              <div className="text-center">
                <div className="border-b border-gray-800 mb-2 h-16"></div>
                <p className="text-xs font-medium text-gray-700">Sender Signature</p>
                <p className="text-xs text-gray-500 mt-1">Sign to confirm equipment supplied</p>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center text-xs text-gray-600 mt-12 pt-6 border-t border-gray-300">
            <p className="font-semibold">This is an official receipt for the item withdrawal</p>
            <p>Generated on: {new Date(withdrawal.createdAt).toLocaleString()}</p>
            <p className="mt-2 text-gray-500">Receipt ID: {withdrawal.id.slice(0, 8).toUpperCase()}</p>
          </div>
        </div>
      </div>

      {showDownloadButton && (
        <Button onClick={handleDownloadPDF} className="mt-4 gap-2 bg-blue-600 hover:bg-blue-700 text-white">
          <Download size={16} />
          Download Receipt as PDF
        </Button>
      )}
    </>
  )
}
