"use client"

<<<<<<< HEAD
import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useAuth } from "@/contexts/auth-context"
=======
import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { supabase, type Recipe } from "@/lib/supabase"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"
>>>>>>> refs/remotes/origin/main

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

<<<<<<< HEAD
interface Recipe {
=======
interface AdditionalCost {
  amount: number
  notes: string
}

interface RecipeData {
>>>>>>> refs/remotes/origin/main
  id: string
  name: string
  category: string
  totalYield: number
  yieldUnit: string
  totalCogs: number
  ingredients: RecipeIngredient[]
  subRecipeIngredients?: SubRecipeIngredient[]
<<<<<<< HEAD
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
=======
  laborCost: AdditionalCost
  operationalCost: AdditionalCost
  packagingCost: AdditionalCost
  canBeUsedAsIngredient: boolean
  createdAt: Date
  cogsPerUnit: number
}

interface RecipesContextType {
  recipes: RecipeData[]
  loading: boolean
  addRecipe: (recipe: Omit<RecipeData, "id" | "createdAt" | "cogsPerUnit">) => Promise<boolean>
  updateRecipe: (id: string, recipe: Partial<RecipeData>) => Promise<boolean>
  deleteRecipe: (id: string) => Promise<boolean>
  getRecipe: (id: string) => RecipeData | undefined
  refreshRecipes: () => Promise<void>
>>>>>>> refs/remotes/origin/main
}

const RecipesContext = createContext<RecipesContextType | undefined>(undefined)

export function RecipesProvider({ children }: { children: ReactNode }) {
<<<<<<< HEAD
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
=======
  const [recipes, setRecipes] = useState<RecipeData[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const { toast } = useToast()

  const transformRecipeFromDB = (dbRecipe: Recipe): RecipeData => {
    return {
      id: dbRecipe.id,
      name: dbRecipe.name,
      category: dbRecipe.category_id || "Uncategorized", // We'll need to join with categories later
      totalYield: dbRecipe.total_yield,
      yieldUnit: dbRecipe.yield_unit,
      totalCogs: dbRecipe.total_cogs,
      ingredients: dbRecipe.ingredients || [],
      subRecipeIngredients: dbRecipe.sub_recipe_ingredients || [],
      laborCost: dbRecipe.labor_cost || { amount: 0, notes: "" },
      operationalCost: dbRecipe.operational_cost || { amount: 0, notes: "" },
      packagingCost: dbRecipe.packaging_cost || { amount: 0, notes: "" },
      canBeUsedAsIngredient: dbRecipe.can_be_used_as_ingredient,
      createdAt: new Date(dbRecipe.created_at),
      cogsPerUnit: dbRecipe.total_cogs / dbRecipe.total_yield
    }
  }

  const fetchRecipes = async () => {
    if (!user) {
      setRecipes([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('recipes')
        .select(`
          *,
          categories!recipes_category_id_fkey(name)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching recipes:', error)
        toast({
          title: "Error",
          description: "Failed to load recipes. Please refresh the page.",
          variant: "destructive"
        })
        return
      }

      const transformedRecipes = (data || []).map(dbRecipe => ({
        ...transformRecipeFromDB(dbRecipe),
        category: (dbRecipe as any).categories?.name || "Uncategorized"
      }))

      setRecipes(transformedRecipes)
    } catch (error) {
      console.error('Error fetching recipes:', error)
      toast({
        title: "Error",
        description: "Failed to load recipes. Please refresh the page.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRecipes()
  }, [user])

  const addRecipe = async (recipeData: Omit<RecipeData, "id" | "createdAt" | "cogsPerUnit">): Promise<boolean> => {
    if (!user) return false

    try {
      // First, get the category_id from category name
      const { data: categoryData } = await supabase
        .from('categories')
        .select('id')
        .eq('name', recipeData.category)
        .eq('user_id', user.id)
        .eq('type', 'recipe')
        .single()

      const { data, error } = await supabase
        .from('recipes')
        .insert({
          user_id: user.id,
          name: recipeData.name,
          category_id: categoryData?.id || null,
          total_yield: recipeData.totalYield,
          yield_unit: recipeData.yieldUnit,
          total_cogs: recipeData.totalCogs,
          labor_cost: recipeData.laborCost,
          operational_cost: recipeData.operationalCost,
          packaging_cost: recipeData.packagingCost,
          can_be_used_as_ingredient: recipeData.canBeUsedAsIngredient,
          ingredients: recipeData.ingredients,
          sub_recipe_ingredients: recipeData.subRecipeIngredients || []
        })
        .select()
        .single()

      if (error) {
        console.error('Error adding recipe:', error)
        toast({
          title: "Error",
          description: "Failed to add recipe. Please try again.",
          variant: "destructive"
        })
        return false
      }

      const newRecipe = {
        ...transformRecipeFromDB(data),
        category: recipeData.category
      }
      setRecipes(prev => [newRecipe, ...prev])
      return true
    } catch (error) {
      console.error('Error adding recipe:', error)
      toast({
        title: "Error",
        description: "Failed to add recipe. Please try again.",
        variant: "destructive"
      })
      return false
    }
  }

  const updateRecipe = async (id: string, recipeData: Partial<RecipeData>): Promise<boolean> => {
    if (!user) return false

    try {
      let category_id = null
      if (recipeData.category) {
        const { data: categoryData } = await supabase
          .from('categories')
          .select('id')
          .eq('name', recipeData.category)
          .eq('user_id', user.id)
          .eq('type', 'recipe')
          .single()
        category_id = categoryData?.id || null
      }

      const updateData: any = {}
      if (recipeData.name) updateData.name = recipeData.name
      if (category_id !== null) updateData.category_id = category_id
      if (recipeData.totalYield) updateData.total_yield = recipeData.totalYield
      if (recipeData.yieldUnit) updateData.yield_unit = recipeData.yieldUnit
      if (recipeData.totalCogs !== undefined) updateData.total_cogs = recipeData.totalCogs
      if (recipeData.laborCost) updateData.labor_cost = recipeData.laborCost
      if (recipeData.operationalCost) updateData.operational_cost = recipeData.operationalCost
      if (recipeData.packagingCost) updateData.packaging_cost = recipeData.packagingCost
      if (recipeData.canBeUsedAsIngredient !== undefined) updateData.can_be_used_as_ingredient = recipeData.canBeUsedAsIngredient
      if (recipeData.ingredients) updateData.ingredients = recipeData.ingredients
      if (recipeData.subRecipeIngredients) updateData.sub_recipe_ingredients = recipeData.subRecipeIngredients

      const { data, error } = await supabase
        .from('recipes')
        .update(updateData)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single()

      if (error) {
        console.error('Error updating recipe:', error)
        toast({
          title: "Error",
          description: "Failed to update recipe. Please try again.",
          variant: "destructive"
        })
        return false
      }

      const updatedRecipe = {
        ...transformRecipeFromDB(data),
        category: recipeData.category || recipes.find(r => r.id === id)?.category || "Uncategorized"
      }
      setRecipes(prev => prev.map(recipe => recipe.id === id ? updatedRecipe : recipe))
      return true
    } catch (error) {
      console.error('Error updating recipe:', error)
      toast({
        title: "Error",
        description: "Failed to update recipe. Please try again.",
        variant: "destructive"
      })
      return false
    }
  }

  const deleteRecipe = async (id: string): Promise<boolean> => {
    if (!user) return false

    try {
      const { error } = await supabase
        .from('recipes')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) {
        console.error('Error deleting recipe:', error)
        toast({
          title: "Error",
          description: "Failed to delete recipe. Please try again.",
          variant: "destructive"
        })
        return false
      }

      setRecipes(prev => prev.filter(recipe => recipe.id !== id))
      return true
    } catch (error) {
      console.error('Error deleting recipe:', error)
      toast({
        title: "Error",
        description: "Failed to delete recipe. Please try again.",
        variant: "destructive"
      })
      return false
    }
  }

  const getRecipe = (id: string) => {
    return recipes.find(recipe => recipe.id === id)
  }

  const refreshRecipes = async () => {
    await fetchRecipes()
>>>>>>> refs/remotes/origin/main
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
<<<<<<< HEAD
      value={{ recipes, loading, refresh, addRecipe, updateRecipe, deleteRecipe, getRecipe }}
=======
      value={{
        recipes,
        loading,
        addRecipe,
        updateRecipe,
        deleteRecipe,
        getRecipe,
        refreshRecipes
      }}
>>>>>>> refs/remotes/origin/main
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