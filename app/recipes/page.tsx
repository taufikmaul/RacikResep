"use client"

import { useRouter } from "next/navigation"
import { MainLayout } from "@/components/main-layout"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { useSettings } from "@/contexts/settings-context"
import { useRecipes, Recipe } from "@/contexts/recipes-context"
import { useSalesChannels } from "@/hooks/use-sales-channels"
import { useToast } from "@/hooks/use-toast"
import { Plus, Pencil, Trash2 } from "lucide-react"

export default function RecipesPage() {
  const { formatCurrency } = useSettings()
  const { recipes, deleteRecipe, loading } = useRecipes()
  const { channels } = useSalesChannels()
  const { toast } = useToast()
  const router = useRouter()

  const handleDeleteRecipe = async (id: string) => {
    if (confirm("Are you sure you want to delete this recipe? This action cannot be undone.")) {
      try {
        await deleteRecipe(id)
        toast({ title: "Success", description: "Recipe deleted successfully!" })
      } catch (e) {
        toast({ variant: "destructive", title: "Error", description: "Failed to delete recipe" })
      }
    }
  }

  const columns = [
    {
      key: "name",
      label: "Recipe/Menu Name",
      render: (value: string) => <span className="font-medium">{value}</span>,
    },
    {
      key: "category",
      label: "Category",
      render: (value: string) => <Badge variant="secondary">{value}</Badge>,
    },
    {
      key: "totalCogs",
      label: "Total COGS",
      render: (value: number) => formatCurrency(value),
    },
    {
      key: "sellingPrice",
      label: "Dine-in Price",
      render: (_: any, item: Recipe) => {
        const dineInChannel = channels.find(c => c.name.toLowerCase() === 'dine-in');
        const price = item.prices.find(p => p.channel_id === dineInChannel?.id)?.selling_price;
        return price ? formatCurrency(price) : <span className="text-muted-foreground">-</span>;
      },
    },
    {
      key: "pricedChannels",
      label: "Priced Channels",
      render: (_: any, item: Recipe) => {
        const count = item.prices.length;
        return count > 0 ? <Badge>{count} Channel(s)</Badge> : <Badge variant="outline">Not Set</Badge>;
      },
    },
    {
      key: "actions",
      label: "Actions",
      render: (_: any, item: Recipe) => (
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => router.push(`/recipes/edit/${item.id}`)}>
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
          <Button onClick={() => router.push("/recipes/create")}>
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
              <div className="space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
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
      </div>
    </MainLayout>
  )
}
