"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { MainLayout } from "@/components/main-layout"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRecipes } from "@/contexts/recipes-context"
import { RecipeForm, type RecipeFormInitialValues } from "@/components/recipe-form"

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

interface AdditionalCost {
  amount: number
  notes: string
}

export default function EditRecipePage() {
  const router = useRouter()
  const params = useParams()
  const { getRecipe } = useRecipes()
  const [initial, setInitial] = useState<RecipeFormInitialValues | null>(null)

  useEffect(() => {
    const recipe = getRecipe(params.id as string)
    if (recipe) {
      setInitial({
        id: recipe.id,
        name: recipe.name,
        category: recipe.category,
        totalYield: recipe.totalYield,
        yieldUnit: recipe.yieldUnit,
        ingredients: recipe.ingredients,
        subRecipeIngredients: recipe.subRecipeIngredients,
        laborCost: recipe.laborCost,
        operationalCost: recipe.operationalCost,
        packagingCost: recipe.packagingCost,
        canBeUsedAsIngredient: recipe.canBeUsedAsIngredient,
      })
    }
  }, [params.id, getRecipe])

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/recipes">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Recipes
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">Edit Recipe</h1>
            <p className="text-muted-foreground mt-1">Update your recipe and recalculate its cost of goods sold</p>
          </div>
        </div>
        {initial && <RecipeForm mode="edit" initialValues={initial} onDone={() => router.push("/recipes")} />}
      </div>
    </MainLayout>
  )
}
