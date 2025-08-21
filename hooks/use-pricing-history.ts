"use client"

import { useState, useEffect, useCallback } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useAuth } from "@/contexts/auth-context"
import { PricingHistory } from "@/contexts/recipes-context" // Re-using the type

export const usePricingHistory = () => {
  const { user } = useAuth()
  const [history, setHistory] = useState<PricingHistory[]>([])
  const [loading, setLoading] = useState(true)

  const fetchHistory = useCallback(async () => {
    if (!user) {
      setHistory([])
      setLoading(false)
      return
    }

    setLoading(true)
    const { data, error } = await supabase
      .from("pricing_history")
      .select(`
        *,
        recipes (name),
        recipe_prices (
          sales_channels (name)
        )
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching pricing history:", error)
      setHistory([])
    } else {
      const formattedData = (data || []).map((item: any) => ({
        ...item,
        recipeName: item.recipes?.name || 'N/A',
        channelName: item.recipe_prices?.sales_channels?.name || 'N/A',
      }))
      setHistory(formattedData)
    }
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  return { history, loading, refreshHistory: fetchHistory }
}
