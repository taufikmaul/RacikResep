"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { supabase, type Ingredient } from "@/lib/supabase"
import { useAuth } from "@/contexts/auth-context"
import { useToast } from "@/hooks/use-toast"

interface IngredientsContextType {
  ingredients: Ingredient[]
  loading: boolean
  addIngredient: (ingredient: Omit<Ingredient, "id" | "user_id" | "created_at">) => Promise<boolean>
  updateIngredient: (id: string, ingredient: Omit<Ingredient, "id" | "user_id" | "created_at">) => Promise<boolean>
  deleteIngredient: (id: string) => Promise<boolean>
  getIngredientById: (id: string) => Ingredient | undefined
  refreshIngredients: () => Promise<void>
}

const IngredientsContext = createContext<IngredientsContextType | undefined>(undefined)

export function IngredientsProvider({ children }: { children: ReactNode }) {
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const { toast } = useToast()

  const fetchIngredients = async () => {
    if (!user) {
      setIngredients([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('ingredients')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error fetching ingredients:', error)
        toast({
          title: "Error",
          description: "Failed to load ingredients. Please refresh the page.",
          variant: "destructive"
        })
        return
      }

      setIngredients(data || [])
    } catch (error) {
      console.error('Error fetching ingredients:', error)
      toast({
        title: "Error",
        description: "Failed to load ingredients. Please refresh the page.",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchIngredients()
  }, [user])

  const addIngredient = async (ingredientData: Omit<Ingredient, "id" | "user_id" | "created_at">): Promise<boolean> => {
    if (!user) return false

    try {
      const { data, error } = await supabase
        .from('ingredients')
        .insert({
          ...ingredientData,
          user_id: user.id
        })
        .select()
        .single()

      if (error) {
        console.error('Error adding ingredient:', error)
        toast({
          title: "Error",
          description: "Failed to add ingredient. Please try again.",
          variant: "destructive"
        })
        return false
      }

      setIngredients(prev => [data, ...prev])
      return true
    } catch (error) {
      console.error('Error adding ingredient:', error)
      toast({
        title: "Error",
        description: "Failed to add ingredient. Please try again.",
        variant: "destructive"
      })
      return false
    }
  }

  const updateIngredient = async (id: string, ingredientData: Omit<Ingredient, "id" | "user_id" | "created_at">): Promise<boolean> => {
    if (!user) return false

    try {
      const { data, error } = await supabase
        .from('ingredients')
        .update(ingredientData)
        .eq('id', id)
        .eq('user_id', user.id)
        .select()
        .single()

      if (error) {
        console.error('Error updating ingredient:', error)
        toast({
          title: "Error",
          description: "Failed to update ingredient. Please try again.",
          variant: "destructive"
        })
        return false
      }

      setIngredients(prev => prev.map(ing => ing.id === id ? data : ing))
      return true
    } catch (error) {
      console.error('Error updating ingredient:', error)
      toast({
        title: "Error",
        description: "Failed to update ingredient. Please try again.",
        variant: "destructive"
      })
      return false
    }
  }

  const deleteIngredient = async (id: string): Promise<boolean> => {
    if (!user) return false

    try {
      const { error } = await supabase
        .from('ingredients')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)

      if (error) {
        console.error('Error deleting ingredient:', error)
        toast({
          title: "Error",
          description: "Failed to delete ingredient. Please try again.",
          variant: "destructive"
        })
        return false
      }

      setIngredients(prev => prev.filter(ing => ing.id !== id))
      return true
    } catch (error) {
      console.error('Error deleting ingredient:', error)
      toast({
        title: "Error",
        description: "Failed to delete ingredient. Please try again.",
        variant: "destructive"
      })
      return false
    }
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