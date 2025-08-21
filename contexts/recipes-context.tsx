"use client"

import { createContext, useContext, useEffect, useState, type ReactNode, useCallback } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useAuth } from "@/contexts/auth-context"

interface RecipeIngredient {
  ingredientId: string
  ingredientName: string
  quantity: number
  usageUnit: string
  cost: number
}

interface SubRecipeIngredient {
  recipeId: string
  recipeName: string
  quantity: number
  unit: string
  cost: number
}

// Based on new Supabase schema
export interface SalesChannel {
  id: string
  name: string
  platform_fee_percentage: number
}

export interface RecipePrice {
  id: string
  recipe_id: string
  channel_id: string
  selling_price: number
  sales_channels: Pick<SalesChannel, "name">
}

export interface PricingHistory {
  id: string
  recipe_id: string
  recipe_price_id?: string
  cogs: number
  profit_margin: number
  tax_rate: number
  recommended_price: number
  change_source: string
  notes?: string
  created_at: string
}

export interface Recipe {
  id: string
  name: string
  category: string
  totalYield: number
  yieldUnit: string
  totalCogs: number
  profit_margin: number
  tax_rate: number
  ingredients: any[] // Define more strictly if needed
  subRecipeIngredients: any[] // Define more strictly if needed
  laborCost: any // Define more strictly if needed
  operationalCost: any // Define more strictly if needed
  packagingCost: any // Define more strictly if needed
  canBeUsedAsIngredient: boolean
  prices: RecipePrice[]
}

interface RecipesContextType {
  recipes: Recipe[]
  loading: boolean
  addRecipe: (recipeData: Omit<Recipe, "id" | "prices">) => Promise<void>
  updateRecipe: (id: string, recipeData: Partial<Omit<Recipe, "id" | "prices">>) => Promise<void>
  deleteRecipe: (id: string) => Promise<void>
  getRecipeById: (id: string) => Recipe | undefined
  upsertRecipePrice: (priceData: Omit<RecipePrice, "id" | "sales_channels">) => Promise<void>
  addPricingHistory: (historyData: Omit<PricingHistory, "id" | "created_at">) => Promise<void>
  refreshRecipes: () => Promise<void>
}

const RecipesContext = createContext<RecipesContextType | undefined>(undefined)

export function RecipesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState<boolean>(false)

  const mapRowToRecipe = (row: any): Recipe => ({
    id: row.id,
    name: row.name,
    category: row.categories?.name || "",
    totalYield: Number(row.total_yield) || 0,
    yieldUnit: row.yield_unit,
    totalCogs: Number(row.total_cogs) || 0,
    profit_margin: Number(row.profit_margin) || 0,
    tax_rate: Number(row.tax_rate) || 0,
    ingredients: (row.ingredients || []) as RecipeIngredient[],
    subRecipeIngredients: (row.sub_recipe_ingredients || []) as SubRecipeIngredient[],
    laborCost: (row.labor_cost || { amount: 0, notes: "" }) as Recipe["laborCost"],
    operationalCost: (row.operational_cost || { amount: 0, notes: "" }) as Recipe["operationalCost"],
    packagingCost: (row.packaging_cost || { amount: 0, notes: "" }) as Recipe["packagingCost"],
    canBeUsedAsIngredient: Boolean(row.can_be_used_as_ingredient),
    prices: (row.recipe_prices || []) as RecipePrice[],
  })

  const refreshRecipes = useCallback(async () => {
    if (!user) {
      setRecipes([])
      return
    }
    setLoading(true)
    const { data, error } = await supabase
      .from("recipes")
      .select(`
        *,
        categories (name),
        recipe_prices (
          *,
          sales_channels (name)
        )
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) {
      console.error("Error fetching recipes:", error)
      setRecipes([])
    } else {
      setRecipes((data || []).map(mapRowToRecipe))
    }
    setLoading(false)
  }, [user])

  useEffect(() => {
    refreshRecipes()
  }, [refreshRecipes])

  const findCategoryId = async (categoryName: string) => {
    // ... (existing implementation)
  }

  const addRecipe: RecipesContextType["addRecipe"] = async (recipe) => {
    // ... (existing implementation, but ensure profit_margin and tax_rate are included)
  }

  const updateRecipe: RecipesContextType["updateRecipe"] = async (id, updated) => {
    if (!user) return
    const patch: any = { ...updated } // Simplified patch
    if (updated.category) {
      patch.category_id = await findCategoryId(updated.category)
      delete patch.category
    }
    
    const { error } = await supabase.from("recipes").update(patch).eq("id", id).eq("user_id", user.id)
    if (error) throw error
    await refreshRecipes()
  }

  const deleteRecipe: RecipesContextType["deleteRecipe"] = async (id) => {
    // ... (existing implementation)
  }

  const getRecipeById: RecipesContextType["getRecipeById"] = (id) => recipes.find((r) => r.id === id)

  const upsertRecipePrice: RecipesContextType["upsertRecipePrice"] = async (priceData) => {
    if (!user) throw new Error("User not authenticated")
    
    const { data, error } = await supabase
      .from("recipe_prices")
      .upsert(priceData, { onConflict: 'recipe_id,channel_id' })
      .select()
      .single()

    if (error) throw error
    await refreshRecipes() // Refresh to get the latest prices
    return data
  }

  const addPricingHistory: RecipesContextType["addPricingHistory"] = async (historyData) => {
    if (!user) throw new Error("User not authenticated")
    
    const { error } = await supabase.from("pricing_history").insert([{ ...historyData, user_id: user.id }])
    if (error) throw error
    // No need to refresh recipes, as this is a separate log
  }

  return (
    <RecipesContext.Provider
      value={{ 
        recipes, 
        loading, 
        addRecipe, 
        updateRecipe, 
        deleteRecipe, 
        getRecipeById,
        upsertRecipePrice,
        addPricingHistory,
        refreshRecipes 
      }}
    >
      {children}
    </RecipesContext.Provider>
  )
}

export function useRecipes() {
  const context = useContext(RecipesContext)
  if (context === undefined) {
    throw new Error("useRecipes must be used within a RecipesProvider")
  }
  return context
}