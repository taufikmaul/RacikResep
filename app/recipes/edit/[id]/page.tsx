"use client"

import { useRouter, useParams } from "next/navigation"
import { MainLayout } from "@/components/main-layout"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRecipes } from "@/contexts/recipes-context"
import { RecipeForm } from "@/components/recipe-form"
import { Skeleton } from "@/components/ui/skeleton"

export default function EditRecipePage() {
  const router = useRouter()
  const params = useParams()
  const { getRecipeById, loading } = useRecipes()

  const recipe = getRecipeById(params.id as string)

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
            <p className="text-muted-foreground mt-1">
              Update your recipe details and pricing settings across all sales channels.
            </p>
          </div>
        </div>
        
        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : recipe ? (
          <RecipeForm recipe={recipe} onDone={() => router.push("/recipes")} />
        ) : (
          <p className="text-center text-muted-foreground">Recipe not found.</p>
        )}
      </div>
    </MainLayout>
  )
}
