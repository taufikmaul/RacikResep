"use client"

import { useState, useEffect } from "react"

interface Category {
  id: string
  name: string
  description: string
  type: "ingredient" | "recipe"
  createdAt: string
}

export function useCategories() {
  const [ingredientCategories, setIngredientCategories] = useState<Category[]>([])
  const [recipeCategories, setRecipeCategories] = useState<Category[]>([])

  useEffect(() => {
    const savedIngredientCategories = localStorage.getItem("racikresep-ingredient-categories")
    const savedRecipeCategories = localStorage.getItem("racikresep-recipe-categories")

    if (savedIngredientCategories) {
      try {
        setIngredientCategories(JSON.parse(savedIngredientCategories))
      } catch (error) {
        console.error("Failed to parse ingredient categories:", error)
        setIngredientCategories(getDefaultIngredientCategories())
      }
    } else {
      setIngredientCategories(getDefaultIngredientCategories())
    }

    if (savedRecipeCategories) {
      try {
        setRecipeCategories(JSON.parse(savedRecipeCategories))
      } catch (error) {
        console.error("Failed to parse recipe categories:", error)
        setRecipeCategories(getDefaultRecipeCategories())
      }
    } else {
      setRecipeCategories(getDefaultRecipeCategories())
    }
  }, [])

  const getDefaultIngredientCategories = (): Category[] => [
    {
      id: "1",
      name: "Beverages",
      description: "Coffee, tea, and other beverage ingredients",
      type: "ingredient",
      createdAt: new Date().toISOString(),
    },
    {
      id: "2",
      name: "Dairy",
      description: "Milk, cream, cheese, and dairy products",
      type: "ingredient",
      createdAt: new Date().toISOString(),
    },
    {
      id: "3",
      name: "Sweeteners",
      description: "Sugar, honey, syrups, and sweetening agents",
      type: "ingredient",
      createdAt: new Date().toISOString(),
    },
    {
      id: "4",
      name: "Flavorings",
      description: "Vanilla, chocolate, and flavor extracts",
      type: "ingredient",
      createdAt: new Date().toISOString(),
    },
    {
      id: "5",
      name: "Baking",
      description: "Flour, baking powder, and baking ingredients",
      type: "ingredient",
      createdAt: new Date().toISOString(),
    },
    {
      id: "6",
      name: "Proteins",
      description: "Meat, fish, eggs, and protein sources",
      type: "ingredient",
      createdAt: new Date().toISOString(),
    },
    {
      id: "7",
      name: "Vegetables",
      description: "Fresh and processed vegetables",
      type: "ingredient",
      createdAt: new Date().toISOString(),
    },
    {
      id: "8",
      name: "Fruits",
      description: "Fresh and processed fruits",
      type: "ingredient",
      createdAt: new Date().toISOString(),
    },
    {
      id: "9",
      name: "Spices & Herbs",
      description: "Seasonings, spices, and herbs",
      type: "ingredient",
      createdAt: new Date().toISOString(),
    },
    {
      id: "10",
      name: "Oils & Fats",
      description: "Cooking oils, butter, and fats",
      type: "ingredient",
      createdAt: new Date().toISOString(),
    },
  ]

  const getDefaultRecipeCategories = (): Category[] => [
    {
      id: "1",
      name: "Hot Beverages",
      description: "Coffee, tea, and hot drinks",
      type: "recipe",
      createdAt: new Date().toISOString(),
    },
    {
      id: "2",
      name: "Cold Beverages",
      description: "Iced drinks, smoothies, and cold beverages",
      type: "recipe",
      createdAt: new Date().toISOString(),
    },
    {
      id: "3",
      name: "Appetizers",
      description: "Starters and small plates",
      type: "recipe",
      createdAt: new Date().toISOString(),
    },
    {
      id: "4",
      name: "Main Courses",
      description: "Primary dishes and entrees",
      type: "recipe",
      createdAt: new Date().toISOString(),
    },
    {
      id: "5",
      name: "Desserts",
      description: "Sweet treats and desserts",
      type: "recipe",
      createdAt: new Date().toISOString(),
    },
    {
      id: "6",
      name: "Pastries",
      description: "Baked goods and pastries",
      type: "recipe",
      createdAt: new Date().toISOString(),
    },
    {
      id: "7",
      name: "Salads",
      description: "Fresh salads and healthy options",
      type: "recipe",
      createdAt: new Date().toISOString(),
    },
    {
      id: "8",
      name: "Sandwiches",
      description: "Sandwiches, wraps, and handheld items",
      type: "recipe",
      createdAt: new Date().toISOString(),
    },
  ]

  return {
    ingredientCategories,
    recipeCategories,
  }
}
