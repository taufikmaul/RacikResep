"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { MainLayout } from "@/components/main-layout"
import { DataTable } from "@/components/data-table"
import { RecipeDrawer } from "@/components/recipe-drawer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useSettings } from "@/contexts/settings-context"
import { useRecipes } from "@/contexts/recipes-context"
import { useToast } from "@/hooks/use-toast"
import { Plus, Pencil, Trash2, CheckCircle } from "lucide-react"

export default function RecipesPage() {
  const { formatCurrency } = useSettings()
  const { recipes, loading, deleteRecipe } = useRecipes()
  const { toast } = useToast()
  const searchParams = useSearchParams()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedRecipe, setSelectedRecipe] = useState<any>(null)
  const [drawerMode, setDrawerMode] = useState<"create" | "edit">("create")

  useEffect(() => {
    const action = searchParams.get("action")
    if (action === "create") {
      setDrawerMode("create")
      setSelectedRecipe(null)
      setDrawerOpen(true)
    }
  }, [searchParams])

  const handleCreateRecipe = () => {
    setDrawerMode("create")
    setSelectedRecipe(null)
    setDrawerOpen(true)
  }

  const handleEditRecipe = (recipe: any) => {
    setDrawerMode("edit")
    setSelectedRecipe(recipe)
    setDrawerOpen(true)
  }

  const handleDeleteRecipe = async (id: string) => {
    if (confirm("Are you sure you want to delete this recipe?")) {
      const success = await deleteRecipe(id)
      if (success) {
        toast({
          title: "Success",
          description: "Recipe deleted successfully!",
        })
      }
    }
  }

  const columns = [
    {
      key: "name" as keyof any,
      label: "Recipe/Menu Name",
      sortable: true,
      render: (value: string) => <span className="font-medium">{value}</span>,
    },
    {
      key: "category" as keyof any,
      label: "Category",
      sortable: true,
      render: (value: string) => <Badge variant="secondary">{value}</Badge>,
    },
    {
      key: "totalYield" as keyof any,
      label: "Total Yield",
      sortable: true,
      render: (value: number, item: any) => (
        <span>
          {value} {item.yieldUnit}
        </span>
      ),
    },
    {
      key: "totalCogs" as keyof any,
      label: "Total COGS",
      sortable: true,
      render: (value: number) => formatCurrency(value),
    },
    {
      key: "cogsPerUnit" as keyof any,
      label: "COGS per Unit",
      sortable: true,
      render: (value: number) => formatCurrency(value),
    },
    {
      key: "canBeUsedAsIngredient" as keyof any,
      label: "Recipe Ingredient",
      sortable: true,
      render: (value: boolean) =>
        value ? (
          <div className="flex items-center gap-1 text-green-600">
            <CheckCircle className="h-4 w-4" />
            <span className="text-xs">Can be used</span>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">Not available</span>
        ),
    },
    {
      key: "actions" as keyof any,
      label: "Actions",
      render: (_: any, item: any) => (
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => handleEditRecipe(item)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDeleteRecipe(item.id)}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Recipe & Menu List</h1>
            <p className="text-muted-foreground mt-1">Manage your recipes and track their cost of goods sold</p>
          </div>
          <Button onClick={handleCreateRecipe}>
            <Plus className="h-4 w-4 mr-2" />
            Create New Recipe
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Recipes ({recipes.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Skeleton className="h-10 w-72" />
                  <Skeleton className="h-10 w-20" />
                </div>
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              </div>
            ) : recipes.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">No recipes created yet</p>
                <Button onClick={handleCreateRecipe}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Recipe
                </Button>
              </div>
            ) : (
              <DataTable
                data={recipes}
                columns={columns}
                searchPlaceholder="Search recipes..."
                defaultItemsPerPage={10}
              />
            )}
          </CardContent>
        </Card>

        <RecipeDrawer open={drawerOpen} onOpenChange={setDrawerOpen} recipe={selectedRecipe} mode={drawerMode} />
      </div>
    </MainLayout>
  )
}
