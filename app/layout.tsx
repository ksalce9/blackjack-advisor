import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Blackjack Advisor",
  description: "Advanced Card Counter & Strategy Guide",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}