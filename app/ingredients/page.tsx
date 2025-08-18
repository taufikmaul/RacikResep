"use client"

import { MainLayout } from "@/components/main-layout"
import { IngredientDialog } from "@/components/ingredient-dialog"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Pencil, Trash2 } from "lucide-react"
import { useSettings } from "@/contexts/settings-context"
import { useIngredients } from "@/contexts/ingredients-context"

interface Ingredient {
  id: string
  name: string
  category: string
  purchasePrice: number
  netWeight: number
  purchaseUnit: string
  usageUnit: string
}

export default function IngredientsPage() {
  const { ingredients, addIngredient, updateIngredient, deleteIngredient } = useIngredients()
  const { formatCurrency, getCurrencySymbol } = useSettings()

  const calculateUnitPrice = (ingredient: Ingredient) => {
    return (ingredient.purchasePrice / ingredient.netWeight).toFixed(4)
  }

  const columns = [
    {
      key: "name" as keyof Ingredient,
      label: "Ingredient Name",
      sortable: true,
      render: (value: string) => <span className="font-medium">{value}</span>,
    },
    {
      key: "category" as keyof Ingredient,
      label: "Category",
      sortable: true,
    },
    {
      key: "purchasePrice" as keyof Ingredient,
      label: `Purchase Price (${getCurrencySymbol()})`,
      sortable: true,
      render: (value: number) => formatCurrency(value),
    },
    {
      key: "purchaseUnit" as keyof Ingredient,
      label: "Purchase Unit",
      sortable: true,
      render: (value: string, item: Ingredient) => `${item.netWeight} ${value}`,
    },
    {
      key: "unitPrice" as keyof Ingredient,
      label: `Unit Price (${getCurrencySymbol()}/unit)`,
      sortable: true,
      render: (_: any, item: Ingredient) => `${getCurrencySymbol()}${calculateUnitPrice(item)}/${item.usageUnit}`,
    },
    {
      key: "actions" as keyof Ingredient,
      label: "Actions",
      render: (_: any, item: Ingredient) => (
        <div className="flex justify-end gap-2">
          <IngredientDialog
            ingredient={item}
            onSave={(data) => updateIngredient(item.id, data)}
            trigger={
              <Button variant="outline" size="sm">
                <Pencil className="h-4 w-4" />
              </Button>
            }
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => deleteIngredient(item.id)}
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
          <IngredientDialog onSave={addIngredient} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Ingredients</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable
              data={ingredients}
              columns={columns}
              searchPlaceholder="Search ingredients..."
              defaultItemsPerPage={5}
            />
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
