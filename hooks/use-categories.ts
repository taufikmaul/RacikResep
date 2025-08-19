"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useAuth } from "@/contexts/auth-context"

interface CategoryData {
  id: string
  name: string
  description: string
  type: "ingredient" | "recipe"
  createdAt: string
}

export function useCategories() {
  const { user } = useAuth()
  const [ingredientCategories, setIngredientCategories] = useState<Category[]>([])
  const [recipeCategories, setRecipeCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState<boolean>(false)

  const mapRow = (row: any): Category => ({
    id: row.id,
    name: row.name,
    description: row.description || "",
    type: row.type,
    createdAt: row.created_at,
  })

  const refresh = async () => {
    if (!user) {
      setIngredientCategories([])
      setRecipeCategories([])
      return
    }
    setLoading(true)
    const [ing, rec] = await Promise.all([
      supabase.from("categories").select("*").eq("user_id", user.id).eq("type", "ingredient").order("created_at"),
      supabase.from("categories").select("*").eq("user_id", user.id).eq("type", "recipe").order("created_at"),
    ])
    if (!ing.error && ing.data) setIngredientCategories(ing.data.map(mapRow))
    else setIngredientCategories([])
    if (!rec.error && rec.data) setRecipeCategories(rec.data.map(mapRow))
    else setRecipeCategories([])
    setLoading(false)
  }

  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  const createCategory = async (payload: Omit<Category, "id" | "createdAt">) => {
    if (!user) return
    const { error } = await supabase.from("categories").insert({
      user_id: user.id,
      name: payload.name,
      description: payload.description,
      type: payload.type,
    })
    if (error) throw error
    await refresh()
  }

  const updateCategory = async (id: string, payload: Omit<Category, "id" | "createdAt">) => {
    if (!user) return
    const { error } = await supabase
      .from("categories")
      .update({ name: payload.name, description: payload.description, type: payload.type })
      .eq("id", id)
      .eq("user_id", user.id)
    if (error) throw error
    await refresh()
  }

  const deleteCategory = async (id: string) => {
    if (!user) return
    const { error } = await supabase.from("categories").delete().eq("id", id).eq("user_id", user.id)
    if (error) throw error
    await refresh()
  }

  return { ingredientCategories, recipeCategories, loading, refresh, createCategory, updateCategory, deleteCategory }
}
