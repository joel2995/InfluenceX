import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, Space_Grotesk, Space_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { WalletProvider } from "@/lib/wallet-context"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
})

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
})

export const metadata: Metadata = {
  title: "InfluenceX | Decentralized Influence Token Economy",
  description:
    "Create, trade, and stake influence tokens powered by zero-knowledge proof identity. Build trust without compromising privacy on the Web3 influence economy.",
  keywords: ["Web3", "DeFi", "Token", "Influence", "ZKP", "Blockchain", "Cryptocurrency", "DAO"],
  authors: [{ name: "InfluenceX" }],
  icons: {
    icon: "/favicon.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "InfluenceX | Decentralized Influence Token Economy",
    description: "Create, trade, and stake influence tokens powered by zero-knowledge proof identity.",
    type: "website",
  },
    generator: 'v0.app'
}

export const viewport: Viewport = {
  themeColor: "#0a0b0d",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${spaceGrotesk.variable} ${spaceMono.variable} font-sans antialiased`}>
        <WalletProvider>{children}</WalletProvider>
        <Analytics />
      </body>
    </html>
  )
}
