"use client"

import { useState, useEffect } from "react"
import { supabase, type Category } from "@/lib/supabase"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"

interface CategoryData {
  id: string
  name: string
  description: string
  type: "ingredient" | "recipe"
  createdAt: string
}

export function useCategories() {
  const [ingredientCategories, setIngredientCategories] = useState<CategoryData[]>([])
  const [recipeCategories, setRecipeCategories] = useState<CategoryData[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const { toast } = useToast()

  const transformCategory = (dbCategory: Category): CategoryData => ({
    id: dbCategory.id,
    name: dbCategory.name,
    description: dbCategory.description || "",
    type: dbCategory.type,
    createdAt: dbCategory.created_at
  })

  const fetchCategories = async () => {
    if (!user) {
      setIngredientCategories([])
      setRecipeCategories([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      
      // Fetch ingredient categories
      const { data: ingredientData, error: ingredientError } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', user.id)
        .eq('type', 'ingredient')
        .order('created_at', { ascending: true })

      if (ingredientError) {
        console.error('Error fetching ingredient categories:', ingredientError)
      } else {
        setIngredientCategories((ingredientData || []).map(transformCategory))
      }

      // Fetch recipe categories
      const { data: recipeData, error: recipeError } = await supabase
        .from('categories')
        .select('*')
        .eq('user_id', user.id)
        .eq('type', 'recipe')
        .order('created_at', { ascending: true })

      if (recipeError) {
        console.error('Error fetching recipe categories:', recipeError)
      } else {
        setRecipeCategories((recipeData || []).map(transformCategory))
      }

      // If no categories exist, create default ones
      if ((!ingredientData || ingredientData.length === 0) && (!recipeData || recipeData.length === 0)) {
        await createDefaultCategories()
      }

    } catch (error) {
      console.error('Error fetching categories:', error)
      toast({
        title: "Error",
        description: "Failed to load categories. Please refresh the page.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  const createDefaultCategories = async () => {
    if (!user) return

    const defaultIngredientCategories = [
      { name: "Beverages", description: "Coffee, tea, and other beverage ingredients", type: "ingredient" as const },
      { name: "Dairy", description: "Milk, cream, cheese, and dairy products", type: "ingredient" as const },
      { name: "Sweeteners", description: "Sugar, honey, syrups, and sweetening agents", type: "ingredient" as const },
      { name: "Flavorings", description: "Vanilla, chocolate, and flavor extracts", type: "ingredient" as const },
      { name: "Baking", description: "Flour, baking powder, and baking ingredients", type: "ingredient" as const },
      { name: "Packaging", description: "Cups, lids, and packaging materials", type: "ingredient" as const },
    ]

    const defaultRecipeCategories = [
      { name: "Hot Beverages", description: "Coffee, tea, and hot drinks", type: "recipe" as const },
      { name: "Cold Beverages", description: "Iced drinks, smoothies, and cold beverages", type: "recipe" as const },
      { name: "Pastries", description: "Baked goods and pastries", type: "recipe" as const },
      { name: "Desserts", description: "Sweet treats and desserts", type: "recipe" as const },
    ]

    try {
      // Insert default ingredient categories
      const { data: ingredientCategoriesData, error: ingredientError } = await supabase
        .from('categories')
        .insert(defaultIngredientCategories.map(cat => ({ ...cat, user_id: user.id })))
        .select()

      if (!ingredientError && ingredientCategoriesData) {
        setIngredientCategories(ingredientCategoriesData.map(transformCategory))
      }

      // Insert default recipe categories
      const { data: recipeCategoriesData, error: recipeError } = await supabase
        .from('categories')
        .insert(defaultRecipeCategories.map(cat => ({ ...cat, user_id: user.id })))
        .select()

      if (!recipeError && recipeCategoriesData) {
        setRecipeCategories(recipeCategoriesData.map(transformCategory))
      }

    } catch (error) {
      console.error('Error creating default categories:', error)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [user])

  const addCategory = async (categoryData: Omit<CategoryData, "id" | "createdAt">) => {
    if (!user) return false

    try {
      const { data, error } = await supabase
        .from('categories')
        .insert({
          ...categoryData,
          user_id: user.id
        })
        .select()
        .single()

      if (error) {
        console.error('Error adding category:', error)
        toast({
          title: "Error",
          description: "Failed to add category. Please try again.",
          variant: "destructive"
        })
        return false
      }

      const newCategory = transformCategory(data)
      if (categoryData.type === 'ingredient') {
        setIngredientCategories(prev => [...prev, newCategory])
      } else {
        setRecipeCategories(prev => [...prev, newCategory])
      }
      return true
    } catch (error) {
      console.error('Error adding category:', error)
      return false
    }
  }

  return {
    ingredientCategories,
    recipeCategories,
    loading,
    addCategory,
    refreshCategories: fetchCategories
  }
}