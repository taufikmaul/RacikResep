"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useAuth } from "@/contexts/auth-context"

interface Ingredient {
  id: string
  name: string
  category: string
  purchasePrice: number
  netWeight: number
  purchaseUnit: string
  usageUnit: string
}

interface IngredientsContextType {
  ingredients: Ingredient[]
  loading: boolean
  refresh: () => Promise<void>
  addIngredient: (ingredient: Omit<Ingredient, "id">) => Promise<void>
  updateIngredient: (id: string, ingredient: Omit<Ingredient, "id">) => Promise<void>
  deleteIngredient: (id: string) => Promise<void>
  getIngredientById: (id: string) => Ingredient | undefined
  refreshIngredients: () => Promise<void>
}

const IngredientsContext = createContext<IngredientsContextType | undefined>(undefined)

export function IngredientsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [loading, setLoading] = useState<boolean>(false)

  const mapRowToIngredient = (row: any): Ingredient => ({
    id: row.id,
    name: row.name,
    category: row.categories?.name || "",
    purchasePrice: Number(row.purchase_price) || 0,
    netWeight: Number(row.net_weight) || 0,
    purchaseUnit: row.purchase_unit,
    usageUnit: row.usage_unit,
  })

  const refresh = async () => {
    if (!user) {
      setIngredients([])
      return
    }
    setLoading(true)
    const { data, error } = await supabase
      .from("ingredients")
      .select("id,name,purchase_price,net_weight,purchase_unit,usage_unit,category_id,categories(name)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })

    if (error) {
      setIngredients([])
    } else {
      setIngredients((data || []).map(mapRowToIngredient))
    }
    setLoading(false)
  }

  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id])

  const findCategoryId = async (categoryName: string) => {
    if (!user) return null
    const { data, error } = await supabase
      .from("categories")
      .select("id")
      .eq("name", categoryName)
      .eq("type", "ingredient")
      .eq("user_id", user.id)
      .maybeSingle()
    if (error || !data) return null
    return data.id as string
  }

  const addIngredient = async (ingredientData: Omit<Ingredient, "id">) => {
    if (!user) return
    const categoryId = await findCategoryId(ingredientData.category)
    const payload = {
      user_id: user.id,
      name: ingredientData.name,
      category_id: categoryId,
      purchase_price: ingredientData.purchasePrice,
      net_weight: ingredientData.netWeight,
      purchase_unit: ingredientData.purchaseUnit,
      usage_unit: ingredientData.usageUnit,
    }
    const { error } = await supabase.from("ingredients").insert(payload)
    if (error) throw error
    await refresh()
  }

  const updateIngredient = async (id: string, ingredientData: Omit<Ingredient, "id">) => {
    if (!user) return
    const categoryId = await findCategoryId(ingredientData.category)
    const payload = {
      name: ingredientData.name,
      category_id: categoryId,
      purchase_price: ingredientData.purchasePrice,
      net_weight: ingredientData.netWeight,
      purchase_unit: ingredientData.purchaseUnit,
      usage_unit: ingredientData.usageUnit,
    }
    const { error } = await supabase.from("ingredients").update(payload).eq("id", id).eq("user_id", user.id)
    if (error) throw error
    await refresh()
  }

  const deleteIngredient = async (id: string) => {
    if (!user) return
    const { error } = await supabase.from("ingredients").delete().eq("id", id).eq("user_id", user.id)
    if (error) throw error
    setIngredients((prev) => prev.filter((ing) => ing.id !== id))
  }

  const getIngredientById = (id: string) => {
    return ingredients.find(ing => ing.id === id)
  }

  const refreshIngredients = async () => {
    await fetchIngredients()
  }

  return (
    <IngredientsContext.Provider
      value={{
        ingredients,
        loading,
        refresh,
        addIngredient,
        updateIngredient,
        deleteIngredient,
        getIngredientById,
        refreshIngredients
      }}
    >
      {children}
    </IngredientsContext.Provider>
  )
}

export function useIngredients() {
  const context = useContext(IngredientsContext)
  if (context === undefined) {
    throw new Error("useIngredients must be used within an IngredientsProvider")
  }
  return context
}