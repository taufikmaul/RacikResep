"use client"

import { useEffect } from "react"
import { MainLayout } from "@/components/main-layout"
import { IngredientDialog } from "@/components/ingredient-dialog"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Pencil, Trash2 } from "lucide-react"
import { useSettings } from "@/contexts/settings-context"
import { useIngredients } from "@/contexts/ingredients-context"
import { useToast } from "@/hooks/use-toast"


export default function IngredientsPage() {
<<<<<<< HEAD
  const { ingredients, addIngredient, updateIngredient, deleteIngredient, loading } = useIngredients()
=======
  const { ingredients, loading, addIngredient, updateIngredient, deleteIngredient } = useIngredients()
>>>>>>> refs/remotes/origin/main
  const { formatCurrency, getCurrencySymbol } = useSettings()
  const { toast } = useToast()

  const calculateUnitPrice = (ingredient: any) => {
    return (ingredient.purchase_price / ingredient.net_weight).toFixed(4)
  }

  const handleAddIngredient = async (ingredientData: any) => {
    const success = await addIngredient(ingredientData)
    if (success) {
      // Success toast is handled in the context
    }
  }

  const handleUpdateIngredient = async (id: string, ingredientData: any) => {
    const success = await updateIngredient(id, ingredientData)
    if (success) {
      // Success toast is handled in the context
    }
  }

  const handleDeleteIngredient = async (id: string) => {
    if (confirm("Are you sure you want to delete this ingredient?")) {
      const success = await deleteIngredient(id)
      if (success) {
        // Success toast is handled in the context
      }
    }
  }
  const columns = [
    {
      key: "name" as keyof any,
      label: "Ingredient Name",
      sortable: true,
      render: (value: string) => <span className="font-medium">{value}</span>,
    },
    {
      key: "category_id" as keyof any,
      label: "Category",
      sortable: true,
      render: (value: string) => value || "Uncategorized",
    },
    {
      key: "purchase_price" as keyof any,
      label: `Purchase Price (${getCurrencySymbol()})`,
      sortable: true,
      render: (value: number) => formatCurrency(value),
    },
    {
      key: "purchase_unit" as keyof any,
      label: "Purchase Unit",
      sortable: true,
      render: (value: string, item: any) => `${item.net_weight} ${value}`,
    },
    {
      key: "unitPrice" as keyof any,
      label: `Unit Price (${getCurrencySymbol()}/unit)`,
      sortable: true,
      render: (_: any, item: Ingredient) => `${formatCurrency(Number(item.purchasePrice / item.netWeight))}/${item.usageUnit}`,
    },
    {
      key: "actions" as keyof any,
      label: "Actions",
      render: (_: any, item: any) => (
        <div className="flex justify-end gap-2">
          <IngredientDialog
            ingredient={item}
            onSave={(data) => handleUpdateIngredient(item.id, data)}
            trigger={
              <Button variant="outline" size="sm">
                <Pencil className="h-4 w-4" />
              </Button>
            }
          />
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              try {
                await deleteIngredient(item.id)
                toast({ title: "Deleted", description: "Ingredient removed." })
              } catch (e) {
                toast({ variant: "destructive", title: "Error", description: "Failed to delete ingredient." })
              }
            }}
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
            <h1 className="text-3xl font-bold">Ingredient List</h1>
            <p className="text-muted-foreground mt-1">Manage your raw ingredients and their pricing information</p>
          </div>
          <IngredientDialog onSave={handleAddIngredient} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Ingredients</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <DataTable
                data={ingredients}
                columns={columns}
                searchPlaceholder="Search ingredients..."
                defaultItemsPerPage={5}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
