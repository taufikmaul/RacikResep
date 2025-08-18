"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { MainLayout } from "@/components/main-layout"
import { RecipeIngredientSelector } from "@/components/recipe-ingredient-selector"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCategories } from "@/hooks/use-categories"
import { useSettings } from "@/contexts/settings-context"
import { useIngredients } from "@/contexts/ingredients-context"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRecipes } from "@/contexts/recipes-context"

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
  cost: number
}

interface AdditionalCost {
  amount: number
  notes: string
}

export default function EditRecipePage() {
  const router = useRouter()
  const params = useParams()
  const { formatCurrency } = useSettings()
  const { ingredients } = useIngredients()
  const { recipes, updateRecipe, getRecipe } = useRecipes()
  const [recipeName, setRecipeName] = useState("")
  const [recipeCategory, setRecipeCategory] = useState("")
  const [recipeIngredients, setRecipeIngredients] = useState<RecipeIngredient[]>([])
  const [laborCost, setLaborCost] = useState<AdditionalCost>({ amount: 0, notes: "" })
  const [operationalCost, setOperationalCost] = useState<AdditionalCost>({ amount: 0, notes: "" })
  const [packagingCost, setPackagingCost] = useState<AdditionalCost>({ amount: 0, notes: "" })
  const [totalYield, setTotalYield] = useState<number>(1)
  const [yieldUnit, setYieldUnit] = useState("serving")
  const [subRecipeIngredients, setSubRecipeIngredients] = useState<SubRecipeIngredient[]>([])
  const [canBeUsedAsIngredient, setCanBeUsedAsIngredient] = useState(false)

  const { recipeCategories } = useCategories()

  useEffect(() => {
    const recipeId = params.id as string
    const recipe = getRecipe(recipeId)

    if (recipe) {
      setRecipeName(recipe.name || "")
      setRecipeCategory(recipe.category || "")
      setTotalYield(recipe.totalYield || 1)
      setYieldUnit(recipe.yieldUnit || "serving")
      setRecipeIngredients(recipe.ingredients || [])
      setSubRecipeIngredients(recipe.subRecipeIngredients || [])
      setLaborCost(recipe.laborCost || { amount: 0, notes: "" })
      setOperationalCost(recipe.operationalCost || { amount: 0, notes: "" })
      setPackagingCost(recipe.packagingCost || { amount: 0, notes: "" })
      setCanBeUsedAsIngredient(recipe.canBeUsedAsIngredient || false)
    }
  }, [params.id, getRecipe])

  const handleAddIngredient = (recipeIngredient: RecipeIngredient) => {
    setRecipeIngredients([...recipeIngredients, recipeIngredient])
  }

  const handleRemoveIngredient = (ingredientId: string) => {
    setRecipeIngredients(recipeIngredients.filter((ing) => ing.ingredientId !== ingredientId))
  }

  const handleUpdateIngredient = (ingredientId: string, newQuantity: number) => {
    setRecipeIngredients(
      recipeIngredients.map((ing) => {
        if (ing.ingredientId === ingredientId) {
          const ingredient = ingredients.find((i) => i.id === ingredientId)
          if (ingredient) {
            const unitPrice = ingredient.purchasePrice / ingredient.netWeight
            const newCost = unitPrice * newQuantity
            return { ...ing, quantity: newQuantity, cost: newCost }
          }
        }
        return ing
      }),
    )
  }

  const handleAddSubRecipe = (subRecipe: SubRecipeIngredient) => {
    setSubRecipeIngredients([...subRecipeIngredients, subRecipe])
  }

  const handleRemoveSubRecipe = (recipeId: string) => {
    setSubRecipeIngredients(subRecipeIngredients.filter((sub) => sub.recipeId !== recipeId))
  }

  const handleUpdateSubRecipe = (recipeId: string, newQuantity: number) => {
    setSubRecipeIngredients(
      subRecipeIngredients.map((sub) => {
        if (sub.recipeId === recipeId) {
          const recipe = recipes.find((r) => r.id === recipeId)
          if (recipe) {
            const unitCost = recipe.totalCogs / recipe.totalYield
            const newCost = unitCost * newQuantity
            return { ...sub, quantity: newQuantity, cost: newCost }
          }
        }
        return sub
      }),
    )
  }

  const handleUpdateRecipe = () => {
    if (
      !recipeName.trim() ||
      !recipeCategory.trim() ||
      (recipeIngredients.length === 0 && subRecipeIngredients.length === 0)
    ) {
      alert("Please fill in all required fields and add at least one ingredient or recipe.")
      return
    }

    updateRecipe(params.id as string, {
      name: recipeName,
      category: recipeCategory,
      totalYield,
      yieldUnit,
      totalCogs,
      ingredients: recipeIngredients,
      subRecipeIngredients,
      laborCost,
      operationalCost,
      packagingCost,
      canBeUsedAsIngredient,
    })

    alert("Recipe updated successfully!")
    router.push("/recipes")
  }

  const ingredientsCost = recipeIngredients.reduce((sum, ing) => sum + ing.cost, 0)
  const packagingIngredientsCost = recipeIngredients
    .filter((ing) => {
      const ingredient = ingredients.find((i) => i.id === ing.ingredientId)
      return ingredient?.category === "Packaging"
    })
    .reduce((sum, ing) => sum + ing.cost, 0)

  const subRecipesCost = subRecipeIngredients.reduce((sum, sub) => sum + sub.cost, 0)

  const totalCogs =
    ingredientsCost +
    subRecipesCost +
    laborCost.amount +
    operationalCost.amount +
    packagingCost.amount +
    packagingIngredientsCost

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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recipe Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="recipeName">Recipe Name</Label>
                  <Input
                    id="recipeName"
                    value={recipeName}
                    onChange={(e) => setRecipeName(e.target.value)}
                    placeholder="e.g., Cappuccino"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="recipeCategory">Recipe Category</Label>
                  <Select value={recipeCategory} onValueChange={setRecipeCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {recipeCategories.map((category) => (
                        <SelectItem key={category.id} value={category.name}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="totalYield">Total Yield</Label>
                  <Input
                    id="totalYield"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={totalYield}
                    onChange={(e) => setTotalYield(Number.parseFloat(e.target.value) || 1)}
                    placeholder="1"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="yieldUnit">Yield Unit</Label>
                  <Select value={yieldUnit} onValueChange={setYieldUnit}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="serving">Serving</SelectItem>
                      <SelectItem value="gram">Gram</SelectItem>
                      <SelectItem value="ml">Milliliter</SelectItem>
                      <SelectItem value="piece">Piece</SelectItem>
                      <SelectItem value="portion">Portion</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="canBeUsedAsIngredient"
                  checked={canBeUsedAsIngredient}
                  onChange={(e) => setCanBeUsedAsIngredient(e.target.checked)}
                  className="rounded border-gray-300"
                />
                <Label htmlFor="canBeUsedAsIngredient" className="text-sm">
                  Recipe Ingredients
                </Label>
                <p className="text-xs text-muted-foreground">This recipe can be used in other recipes</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Additional Costs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Labor Cost</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={laborCost.amount}
                    onChange={(e) => setLaborCost({ ...laborCost, amount: Number.parseFloat(e.target.value) || 0 })}
                    placeholder="0.00"
                  />
                  <Input
                    value={laborCost.notes}
                    onChange={(e) => setLaborCost({ ...laborCost, notes: e.target.value })}
                    placeholder="Notes"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Operational Cost</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={operationalCost.amount}
                    onChange={(e) =>
                      setOperationalCost({ ...operationalCost, amount: Number.parseFloat(e.target.value) || 0 })
                    }
                    placeholder="0.00"
                  />
                  <Input
                    value={operationalCost.notes}
                    onChange={(e) => setOperationalCost({ ...operationalCost, notes: e.target.value })}
                    placeholder="Notes"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Packaging Cost</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    value={packagingCost.amount}
                    onChange={(e) =>
                      setPackagingCost({ ...packagingCost, amount: Number.parseFloat(e.target.value) || 0 })
                    }
                    placeholder="0.00"
                  />
                  <Input
                    value={packagingCost.notes}
                    onChange={(e) => setPackagingCost({ ...packagingCost, notes: e.target.value })}
                    placeholder="Notes"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <RecipeIngredientSelector
              ingredients={ingredients}
              recipeIngredients={recipeIngredients}
              subRecipeIngredients={subRecipeIngredients}
              onAddIngredient={handleAddIngredient}
              onRemoveIngredient={handleRemoveIngredient}
              onUpdateIngredient={handleUpdateIngredient}
              onAddSubRecipe={handleAddSubRecipe}
              onRemoveSubRecipe={handleRemoveSubRecipe}
              onUpdateSubRecipe={handleUpdateSubRecipe}
            />
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cost Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Main Ingredients:</span>
                  <span>{formatCurrency(ingredientsCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Recipe Ingredients:</span>
                  <span>{formatCurrency(subRecipesCost)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Labor:</span>
                  <span>{formatCurrency(laborCost.amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Operational:</span>
                  <span>{formatCurrency(operationalCost.amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Packaging:</span>
                  <span>{formatCurrency(packagingCost.amount + packagingIngredientsCost)}</span>
                </div>
                <hr />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Cost per {yieldUnit}:</span>
                  <span>{formatCurrency(totalCogs / totalYield)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                  <span>Total COGS:</span>
                  <span className="text-primary">{formatCurrency(totalCogs)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-end gap-4">
          <Link href="/recipes">
            <Button variant="outline">Cancel</Button>
          </Link>
          <Button
            onClick={handleUpdateRecipe}
            disabled={!recipeName.trim() || (recipeIngredients.length === 0 && subRecipeIngredients.length === 0)}
          >
            Update Recipe
          </Button>
        </div>
      </div>
    </MainLayout>
  )
}
