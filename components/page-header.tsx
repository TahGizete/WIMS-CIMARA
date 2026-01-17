"use client"

import Image from "next/image"

export function PageHeader() {
  return (
    <header className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-8 py-4 flex items-center gap-4">
        <Image src="/logo.png" alt="CIMARA Logo" width={60} height={60} className="w-16 h-16" priority />
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-gray-900">CIMARA</h1>
          <p className="text-sm text-gray-600 font-medium">Quality Brings Reliability</p>
        </div>
      </div>
    </header>
  )
}
