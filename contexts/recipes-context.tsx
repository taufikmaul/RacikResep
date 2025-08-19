"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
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

interface Recipe {
  id: string
  name: string
  category: string
  totalYield: number
  yieldUnit: string
  totalCogs: number
  ingredients: RecipeIngredient[]
  subRecipeIngredients?: SubRecipeIngredient[]
  laborCost: { amount: number; notes: string }
  operationalCost: { amount: number; notes: string }
  packagingCost: { amount: number; notes: string }
  canBeUsedAsIngredient: boolean
  createdAt: Date
}

interface RecipesContextType {
  recipes: Recipe[]
  loading: boolean
  refresh: () => Promise<void>
  addRecipe: (recipe: Omit<Recipe, "id" | "createdAt">) => Promise<void>
  updateRecipe: (id: string, recipe: Partial<Recipe>) => Promise<void>
  deleteRecipe: (id: string) => Promise<void>
  getRecipe: (id: string) => Recipe | undefined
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
    ingredients: (row.ingredients || []) as RecipeIngredient[],
    subRecipeIngredients: (row.sub_recipe_ingredients || []) as SubRecipeIngredient[],
    laborCost: (row.labor_cost || { amount: 0, notes: "" }) as Recipe["laborCost"],
    operationalCost: (row.operational_cost || { amount: 0, notes: "" }) as Recipe["operationalCost"],
    packagingCost: (row.packaging_cost || { amount: 0, notes: "" }) as Recipe["packagingCost"],
    canBeUsedAsIngredient: Boolean(row.can_be_used_as_ingredient),
    createdAt: row.created_at ? new Date(row.created_at) : new Date(),
  })

  const refresh = async () => {
    if (!user) {
      setRecipes([])
      return
    }
    setLoading(true)
    const { data, error } = await supabase
      .from("recipes")
      .select(
        "id,name,category_id,total_yield,yield_unit,total_cogs,labor_cost,operational_cost,packaging_cost,can_be_used_as_ingredient,ingredients,sub_recipe_ingredients,created_at,categories(name)"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })

    if (error) {
      setRecipes([])
    } else {
      setRecipes((data || []).map(mapRowToRecipe))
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
      .eq("type", "recipe")
      .eq("user_id", user.id)
      .maybeSingle()
    if (error || !data) return null
    return data.id as string
  }

  const addRecipe: RecipesContextType["addRecipe"] = async (recipe) => {
    if (!user) return
    const categoryId = await findCategoryId(recipe.category)
    const payload = {
      user_id: user.id,
      name: recipe.name,
      category_id: categoryId,
      total_yield: recipe.totalYield,
      yield_unit: recipe.yieldUnit,
      total_cogs: recipe.totalCogs,
      labor_cost: recipe.laborCost,
      operational_cost: recipe.operationalCost,
      packaging_cost: recipe.packagingCost,
      can_be_used_as_ingredient: recipe.canBeUsedAsIngredient,
      ingredients: recipe.ingredients,
      sub_recipe_ingredients: recipe.subRecipeIngredients ?? [],
    }
    const { error } = await supabase.from("recipes").insert(payload)
    if (error) throw error
    await refresh()
  }

  const updateRecipe: RecipesContextType["updateRecipe"] = async (id, updated) => {
    if (!user) return
    const patch: any = {}
    if (updated.name !== undefined) patch.name = updated.name
    if (updated.category !== undefined) {
      const categoryId = await findCategoryId(updated.category)
      patch.category_id = categoryId
    }
    if (updated.totalYield !== undefined) patch.total_yield = updated.totalYield
    if (updated.yieldUnit !== undefined) patch.yield_unit = updated.yieldUnit
    if (updated.totalCogs !== undefined) patch.total_cogs = updated.totalCogs
    if (updated.laborCost !== undefined) patch.labor_cost = updated.laborCost
    if (updated.operationalCost !== undefined) patch.operational_cost = updated.operationalCost
    if (updated.packagingCost !== undefined) patch.packaging_cost = updated.packagingCost
    if (updated.canBeUsedAsIngredient !== undefined)
      patch.can_be_used_as_ingredient = updated.canBeUsedAsIngredient
    if (updated.ingredients !== undefined) patch.ingredients = updated.ingredients
    if (updated.subRecipeIngredients !== undefined) patch.sub_recipe_ingredients = updated.subRecipeIngredients

    const { error } = await supabase.from("recipes").update(patch).eq("id", id).eq("user_id", user.id)
    if (error) throw error
    await refresh()
  }

  const deleteRecipe: RecipesContextType["deleteRecipe"] = async (id) => {
    if (!user) return
    const { error } = await supabase.from("recipes").delete().eq("id", id).eq("user_id", user.id)
    if (error) throw error
    setRecipes((prev) => prev.filter((r) => r.id !== id))
  }

  const getRecipe: RecipesContextType["getRecipe"] = (id) => recipes.find((r) => r.id === id)

  return (
    <RecipesContext.Provider
      value={{ recipes, loading, refresh, addRecipe, updateRecipe, deleteRecipe, getRecipe }}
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
