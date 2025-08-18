"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

interface Recipe {
  id: string
  name: string
  category: string
  totalYield: number
  yieldUnit: string
  totalCogs: number
  ingredients: RecipeIngredient[]
  subRecipeIngredients?: SubRecipeIngredient[] // Added sub-recipe ingredients support
  laborCost: { amount: number; notes: string }
  operationalCost: { amount: number; notes: string }
  packagingCost: { amount: number; notes: string }
  canBeUsedAsIngredient: boolean // Added flag for recipe ingredients checklist
  createdAt: Date
}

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

interface RecipesContextType {
  recipes: Recipe[]
  addRecipe: (recipe: Omit<Recipe, "id" | "createdAt">) => void
  updateRecipe: (id: string, recipe: Partial<Recipe>) => void
  deleteRecipe: (id: string) => void
  getRecipe: (id: string) => Recipe | undefined
}

const RecipesContext = createContext<RecipesContextType | undefined>(undefined)

export function RecipesProvider({ children }: { children: ReactNode }) {
  const [recipes, setRecipes] = useState<Recipe[]>([])

  // Load recipes from localStorage on mount
  useEffect(() => {
    const savedRecipes = localStorage.getItem("racikresep_recipes")
    if (savedRecipes) {
      try {
        const parsedRecipes = JSON.parse(savedRecipes).map((recipe: any) => ({
          ...recipe,
          createdAt: new Date(recipe.createdAt),
        }))
        setRecipes(parsedRecipes)
      } catch (error) {
        console.error("Failed to load recipes:", error)
      }
    }
  }, [])

  // Save recipes to localStorage whenever recipes change
  useEffect(() => {
    localStorage.setItem("racikresep_recipes", JSON.stringify(recipes))
  }, [recipes])

  const addRecipe = (recipe: Omit<Recipe, "id" | "createdAt">) => {
    const newRecipe: Recipe = {
      ...recipe,
      id: Date.now().toString(),
      createdAt: new Date(),
    }
    setRecipes((prev) => [...prev, newRecipe])
  }

  const updateRecipe = (id: string, updatedRecipe: Partial<Recipe>) => {
    setRecipes((prev) => prev.map((recipe) => (recipe.id === id ? { ...recipe, ...updatedRecipe } : recipe)))
  }

  const deleteRecipe = (id: string) => {
    setRecipes((prev) => prev.filter((recipe) => recipe.id !== id))
  }

  const getRecipe = (id: string) => {
    return recipes.find((recipe) => recipe.id === id)
  }

  return (
    <RecipesContext.Provider
      value={{
        recipes,
        addRecipe,
        updateRecipe,
        deleteRecipe,
        getRecipe,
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
