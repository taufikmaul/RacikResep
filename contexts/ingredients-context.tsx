"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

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
  addIngredient: (ingredient: Omit<Ingredient, "id">) => void
  updateIngredient: (id: string, ingredient: Omit<Ingredient, "id">) => void
  deleteIngredient: (id: string) => void
  getIngredientById: (id: string) => Ingredient | undefined
}

const IngredientsContext = createContext<IngredientsContextType | undefined>(undefined)

export function IngredientsProvider({ children }: { children: ReactNode }) {
  const [ingredients, setIngredients] = useState<Ingredient[]>([
    {
      id: "1",
      name: "Coffee Beans",
      category: "Beverages",
      purchasePrice: 25.0,
      netWeight: 1,
      purchaseUnit: "kg",
      usageUnit: "gram",
    },
    {
      id: "2",
      name: "Whole Milk",
      category: "Dairy",
      purchasePrice: 4.5,
      netWeight: 1,
      purchaseUnit: "L",
      usageUnit: "ml",
    },
    {
      id: "3",
      name: "Sugar",
      category: "Sweeteners",
      purchasePrice: 2.0,
      netWeight: 1,
      purchaseUnit: "kg",
      usageUnit: "gram",
    },
    {
      id: "4",
      name: "Vanilla Extract",
      category: "Flavorings",
      purchasePrice: 12.0,
      netWeight: 0.1,
      purchaseUnit: "L",
      usageUnit: "ml",
    },
    {
      id: "5",
      name: "Cocoa Powder",
      category: "Baking",
      purchasePrice: 8.5,
      netWeight: 0.5,
      purchaseUnit: "kg",
      usageUnit: "gram",
    },
    {
      id: "6",
      name: "Heavy Cream",
      category: "Dairy",
      purchasePrice: 6.0,
      netWeight: 1,
      purchaseUnit: "L",
      usageUnit: "ml",
    },
    {
      id: "7",
      name: "Paper Cup",
      category: "Packaging",
      purchasePrice: 15.0,
      netWeight: 100,
      purchaseUnit: "pcs",
      usageUnit: "pcs",
    },
    {
      id: "8",
      name: "Plastic Lid",
      category: "Packaging",
      purchasePrice: 8.0,
      netWeight: 100,
      purchaseUnit: "pcs",
      usageUnit: "pcs",
    },
  ])

  const addIngredient = (ingredientData: Omit<Ingredient, "id">) => {
    const newIngredient: Ingredient = {
      ...ingredientData,
      id: Date.now().toString(),
    }
    setIngredients((prev) => [...prev, newIngredient])
  }

  const updateIngredient = (id: string, ingredientData: Omit<Ingredient, "id">) => {
    setIngredients((prev) => prev.map((ing) => (ing.id === id ? { ...ingredientData, id } : ing)))
  }

  const deleteIngredient = (id: string) => {
    setIngredients((prev) => prev.filter((ing) => ing.id !== id))
  }

  const getIngredientById = (id: string) => {
    return ingredients.find((ing) => ing.id === id)
  }

  return (
    <IngredientsContext.Provider
      value={{
        ingredients,
        addIngredient,
        updateIngredient,
        deleteIngredient,
        getIngredientById,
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
