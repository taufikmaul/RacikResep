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

export default function RecipeCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([
    {
      id: "1",
      name: "Hot Beverages",
      description: "Coffee, tea, and other hot drinks",
      type: "recipe",
    },
    {
      id: "2",
      name: "Cold Beverages",
      description: "Iced drinks, smoothies, and cold beverages",
      type: "recipe",
    },
    {
      id: "3",
      name: "Pastries",
      description: "Cakes, muffins, and baked goods",
      type: "recipe",
    },
    {
      id: "4",
      name: "Sandwiches",
      description: "Hot and cold sandwiches",
      type: "recipe",
    },
    {
      id: "5",
      name: "Desserts",
      description: "Sweet treats and dessert items",
      type: "recipe",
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
            type="recipe"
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
            <h1 className="text-3xl font-bold">Recipe Categories</h1>
            <p className="text-muted-foreground mt-1">Organize your recipes and menu items into categories</p>
          </div>
          <CategoryDialog type="recipe" onSave={handleAddCategory} />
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
