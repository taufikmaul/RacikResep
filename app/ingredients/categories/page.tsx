"use client"

import { useState } from "react"
import { MainLayout } from "@/components/main-layout"
import { CategoryDialog } from "@/components/category-dialog"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Pencil, Trash2 } from "lucide-react"

interface Category {
  id: string
  name: string
  description?: string
  type: "ingredient" | "recipe"
}

export default function IngredientCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([
    {
      id: "1",
      name: "Beverages",
      description: "Coffee beans, tea leaves, and other beverage ingredients",
      type: "ingredient",
    },
    {
      id: "2",
      name: "Dairy",
      description: "Milk, cream, cheese, and other dairy products",
      type: "ingredient",
    },
    {
      id: "3",
      name: "Sweeteners",
      description: "Sugar, honey, syrups, and artificial sweeteners",
      type: "ingredient",
    },
    {
      id: "4",
      name: "Flavorings",
      description: "Vanilla, extracts, and flavor enhancers",
      type: "ingredient",
    },
    {
      id: "5",
      name: "Baking",
      description: "Flour, cocoa powder, and baking ingredients",
      type: "ingredient",
    },
  ])

  const handleAddCategory = (categoryData: Omit<Category, "id">) => {
    const newCategory: Category = {
      ...categoryData,
      id: Date.now().toString(),
    }
    setCategories([...categories, newCategory])
  }

  const handleEditCategory = (id: string, categoryData: Omit<Category, "id">) => {
    setCategories(categories.map((cat) => (cat.id === id ? { ...categoryData, id } : cat)))
  }

  const handleDeleteCategory = (id: string) => {
    setCategories(categories.filter((cat) => cat.id !== id))
  }

  const columns = [
    {
      key: "name" as keyof Category,
      label: "Category Name",
      sortable: true,
      render: (value: string) => <span className="font-medium">{value}</span>,
    },
    {
      key: "description" as keyof Category,
      label: "Description",
      sortable: true,
      render: (value: string) => <span className="text-muted-foreground">{value || "No description"}</span>,
    },
    {
      key: "actions" as keyof Category,
      label: "Actions",
      render: (_: any, item: Category) => (
        <div className="flex justify-end gap-2">
          <CategoryDialog
            category={item}
            type="ingredient"
            onSave={(data) => handleEditCategory(item.id, data)}
            trigger={
              <Button variant="outline" size="sm">
                <Pencil className="h-4 w-4" />
              </Button>
            }
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDeleteCategory(item.id)}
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
            <h1 className="text-3xl font-bold">Ingredient Categories</h1>
            <p className="text-muted-foreground mt-1">
              Organize your ingredients into categories for better management
            </p>
          </div>
          <CategoryDialog type="ingredient" onSave={handleAddCategory} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable
              data={categories}
              columns={columns}
              searchPlaceholder="Search categories..."
              defaultItemsPerPage={10}
            />
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
