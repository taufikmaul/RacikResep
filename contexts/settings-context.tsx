"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useAuth } from "@/contexts/auth-context"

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
  const { user } = useAuth()
  const [restaurantInfo, setRestaurantInfo] = useState<RestaurantInfo>(defaultRestaurantInfo)
  const [appSettings, setAppSettings] = useState<AppSettings>(defaultAppSettings)
  const [loading, setLoading] = useState<boolean>(false)

  useEffect(() => {
<<<<<<< HEAD
    // Apply default theme on first mount
    applyTheme(appSettings.theme)
=======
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
>>>>>>> refs/remotes/origin/main
  }, [])

  useEffect(() => {
    const fetchSettings = async () => {
      if (!user) {
        // reset to defaults when logged out
        setRestaurantInfo(defaultRestaurantInfo)
        setAppSettings(defaultAppSettings)
        return
      }
      setLoading(true)
      const { data, error } = await supabase
        .from("user_settings")
        .select("restaurant_info, app_settings")
        .eq("user_id", user.id)
        .maybeSingle()
      if (!error && data) {
        if (data.restaurant_info) setRestaurantInfo(data.restaurant_info as RestaurantInfo)
        if (data.app_settings) {
          setAppSettings(data.app_settings as AppSettings)
          applyTheme((data.app_settings as AppSettings).theme)
        }
      }
      setLoading(false)
    }
    fetchSettings()
  }, [user?.id])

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
    setRestaurantInfo((prev) => ({ ...prev, ...info }))
  }

  const updateAppSettings = (settings: Partial<AppSettings>) => {
    setAppSettings((prev) => {
      const updated = { ...prev, ...settings }
      if (settings.theme) applyTheme(settings.theme)
      return updated
    })
  }

  const saveSettings = async (): Promise<{ success: boolean; message: string }> => {
    try {
      if (!user) {
        return { success: false, message: "You must be logged in to save settings." }
      }

      const payload = {
        user_id: user.id,
        restaurant_info: restaurantInfo,
        app_settings: appSettings,
        updated_at: new Date().toISOString(),
      } as const

      const { error } = await supabase.from("user_settings").upsert(payload, { onConflict: "user_id" })
      if (error) {
        return { success: false, message: error.message }
      }

      applyTheme(appSettings.theme)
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
    const minimumFractionDigits = appSettings.currency === "IDR" ? 0 : 2
    try {
      return new Intl.NumberFormat(appSettings.language, {
        style: "currency",
        currency: appSettings.currency,
        minimumFractionDigits,
      }).format(validAmount)
    } catch {
      const symbol = getCurrencySymbol()
      return `${symbol}${validAmount.toFixed(minimumFractionDigits)}`
    }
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
