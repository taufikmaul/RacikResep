import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { AuthProvider } from "@/contexts/auth-context"
import { SettingsProvider } from "@/contexts/settings-context"
import { AuthProvider } from "@/contexts/auth-context"
import { IngredientsProvider } from "@/contexts/ingredients-context"
import { RecipesProvider } from "@/contexts/recipes-context"
import { Toaster } from "@/components/ui/toaster"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
})

export const metadata: Metadata = {
  title: "RacikResep - F&B COGS Calculator",
  description: "Cost of Goods Sold & Pricing Calculator for F&B Businesses",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <body className="font-sans">
        <AuthProvider>
          <SettingsProvider>
            <IngredientsProvider>
              <RecipesProvider>
                {children}
                <Toaster />
              </RecipesProvider>
            </IngredientsProvider>
          </SettingsProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
