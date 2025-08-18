"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

interface RestaurantInfo {
  name: string
  logo?: string
  address: string
  phone: string
  email: string
}

interface AppSettings {
  currency: string
  language: string
  theme: "light" | "dark" | "system"
  purchaseUnits: string[]
  usageUnits: string[]
}

interface SettingsContextType {
  restaurantInfo: RestaurantInfo
  appSettings: AppSettings
  updateRestaurantInfo: (info: Partial<RestaurantInfo>) => void
  updateAppSettings: (settings: Partial<AppSettings>) => void
  saveSettings: () => Promise<{ success: boolean; message: string }>
  getCurrencySymbol: () => string
  getLanguageLabel: (code: string) => string
  formatCurrency: (amount: number) => string
}

const defaultRestaurantInfo: RestaurantInfo = {
  name: "My Coffee Shop",
  address: "123 Main Street, City, State 12345",
  phone: "+1 (555) 123-4567",
  email: "info@mycoffeeshop.com",
}

const defaultAppSettings: AppSettings = {
  currency: "USD",
  language: "en",
  theme: "system",
  purchaseUnits: ["kg", "L", "pcs", "box", "bag"],
  usageUnits: ["gram", "ml", "pcs", "tsp", "tbsp", "cup"],
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined)

const languageLabels: Record<string, string> = {
  en: "English",
  id: "Bahasa Indonesia",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  zh: "中文",
  ja: "日本語",
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [restaurantInfo, setRestaurantInfo] = useState<RestaurantInfo>(defaultRestaurantInfo)
  const [appSettings, setAppSettings] = useState<AppSettings>(defaultAppSettings)

  useEffect(() => {
    // Keep settings in localStorage as they are user preferences, not core business data
    const savedRestaurantInfo = localStorage.getItem("racikresep-restaurant-info")
    const savedAppSettings = localStorage.getItem("racikresep-app-settings")

    if (savedRestaurantInfo) {
      try {
        setRestaurantInfo(JSON.parse(savedRestaurantInfo))
      } catch (error) {
        console.error("Failed to parse restaurant info from localStorage:", error)
      }
    }

    if (savedAppSettings) {
      try {
        const parsedSettings = JSON.parse(savedAppSettings)
        setAppSettings(parsedSettings)
        applyTheme(parsedSettings.theme)
      } catch (error) {
        console.error("Failed to parse app settings from localStorage:", error)
      }
    }
  }, [])

  const applyTheme = (theme: "light" | "dark" | "system") => {
    const root = document.documentElement

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
      root.classList.toggle("dark", systemTheme === "dark")
    } else {
      root.classList.toggle("dark", theme === "dark")
    }
  }

  const updateRestaurantInfo = (info: Partial<RestaurantInfo>) => {
    setRestaurantInfo((prev) => {
      const updated = { ...prev, ...info }
      localStorage.setItem("racikresep-restaurant-info", JSON.stringify(updated))
      return updated
    })
  }

  const updateAppSettings = (settings: Partial<AppSettings>) => {
    setAppSettings((prev) => {
      const updated = { ...prev, ...settings }
      if (settings.theme) {
        applyTheme(settings.theme)
      }
      localStorage.setItem("racikresep-app-settings", JSON.stringify(updated))
      return updated
    })
  }

  const saveSettings = async (): Promise<{ success: boolean; message: string }> => {
    try {
      localStorage.setItem("racikresep-restaurant-info", JSON.stringify(restaurantInfo))
      localStorage.setItem("racikresep-app-settings", JSON.stringify(appSettings))
      applyTheme(appSettings.theme)

      // Simulate async operation
      await new Promise((resolve) => setTimeout(resolve, 500))

      return { success: true, message: "Settings saved successfully!" }
    } catch (error) {
      console.error("Failed to save settings:", error)
      return { success: false, message: "Failed to save settings. Please try again." }
    }
  }

  const getCurrencySymbol = () => {
    const currencySymbols: Record<string, string> = {
      USD: "$",
      EUR: "€",
      GBP: "£",
      JPY: "¥",
      IDR: "Rp",
    }
    return currencySymbols[appSettings.currency] || "$"
  }

  const getLanguageLabel = (code: string) => {
    return languageLabels[code] || code
  }

  const formatCurrency = (amount: number) => {
    const validAmount = typeof amount === "number" && !isNaN(amount) ? amount : 0
    const symbol = getCurrencySymbol()
    return `${symbol}${validAmount.toFixed(2)}`
  }

  return (
    <SettingsContext.Provider
      value={{
        restaurantInfo,
        appSettings,
        updateRestaurantInfo,
        updateAppSettings,
        saveSettings,
        getCurrencySymbol,
        getLanguageLabel,
        formatCurrency,
      }}
    >
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (context === undefined) {
    throw new Error("useSettings must be used within a SettingsProvider")
  }
  return context
}
