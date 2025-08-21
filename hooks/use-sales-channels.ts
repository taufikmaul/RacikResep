"use client"

import { useState, useEffect, useCallback } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useAuth } from "@/contexts/auth-context"

export interface SalesChannel {
  id: string
  name: string
  platform_fee_percentage: number
  is_default: boolean
}

export const useSalesChannels = () => {
  const { user } = useAuth()
  const [channels, setChannels] = useState<SalesChannel[]>([])
  const [loading, setLoading] = useState(true)

  const fetchChannels = useCallback(async () => {
    if (!user) {
      setChannels([])
      setLoading(false)
      return
    }

    setLoading(true)
    const { data, error } = await supabase
      .from("sales_channels")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })

    if (error) {
      console.error("Error fetching sales channels:", error)
      setChannels([])
    } else {
      setChannels(data || [])
    }
    setLoading(false)
  }, [user])

  useEffect(() => {
    fetchChannels()
  }, [fetchChannels])

  const addChannel = async (channelData: Omit<SalesChannel, "id" | "is_default">) => {
    if (!user) throw new Error("User not authenticated")

    const { data, error } = await supabase
      .from("sales_channels")
      .insert([{ ...channelData, user_id: user.id }])
      .select()
      .single()

    if (error) throw error
    if (data) setChannels(prev => [...prev, data])
  }

  const updateChannel = async (id: string, channelData: Partial<Omit<SalesChannel, "id">>) => {
    if (!user) throw new Error("User not authenticated")

    const { data, error } = await supabase
      .from("sales_channels")
      .update(channelData)
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single()

    if (error) throw error
    if (data) {
      setChannels(prev => prev.map(c => c.id === id ? data : c))
    }
  }

  const deleteChannel = async (id: string) => {
    if (!user) throw new Error("User not authenticated")

    const { error } = await supabase
      .from("sales_channels")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) throw error
    setChannels(prev => prev.filter(c => c.id !== id))
  }

  return { channels, loading, fetchChannels, addChannel, updateChannel, deleteChannel }
}
