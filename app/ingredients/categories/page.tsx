"use client"

import { MainLayout } from "@/components/main-layout"
import { CategoryDialog } from "@/components/category-dialog"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Pencil, Trash2 } from "lucide-react"
import { useCategories } from "@/hooks/use-categories"
import { useToast } from "@/hooks/use-toast"
import { Skeleton } from "@/components/ui/skeleton"

interface Category {
  id: string
  name: string
  description?: string
  type: "ingredient" | "recipe"
}

export default function IngredientCategoriesPage() {
  const { ingredientCategories, loading, createCategory, updateCategory, deleteCategory } = useCategories()
  const { toast } = useToast()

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
            onSave={async (data) => {
              try {
                await updateCategory(item.id, data)
                toast({ title: "Updated", description: "Category updated" })
              } catch (e) {
                toast({ variant: "destructive", title: "Error", description: "Failed to update category" })
              }
            }}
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
                await deleteCategory(item.id)
                toast({ title: "Deleted", description: "Category removed" })
              } catch (e) {
                toast({ variant: "destructive", title: "Error", description: "Failed to delete category" })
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
            <h1 className="text-3xl font-bold">Ingredient Categories</h1>
            <p className="text-muted-foreground mt-1">
              Organize your ingredients into categories for better management
            </p>
          </div>
          <CategoryDialog
            type="ingredient"
            onSave={async (data) => {
              try {
                await createCategory(data)
                toast({ title: "Created", description: "Category added" })
              } catch (e) {
                toast({ variant: "destructive", title: "Error", description: "Failed to create category" })
              }
            }}
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Categories</CardTitle>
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
                data={ingredientCategories}
                columns={columns}
                searchPlaceholder="Search categories..."
                defaultItemsPerPage={10}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
