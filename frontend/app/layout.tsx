import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "AI Dashboard",
  description: "Multi-agent monitoring",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-bg text-white min-h-screen font-mono">{children}</body>
    </html>
  )
}
