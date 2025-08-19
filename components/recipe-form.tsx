"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { RecipeIngredientSelector } from "@/components/recipe-ingredient-selector"
import { useCategories } from "@/hooks/use-categories"
import { useSettings } from "@/contexts/settings-context"
import { useIngredients } from "@/contexts/ingredients-context"
import { useRecipes } from "@/contexts/recipes-context"
import { useToast } from "@/hooks/use-toast"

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

export interface RecipeFormInitialValues {
  id?: string
  name?: string
  category?: string
  totalYield?: number
  yieldUnit?: string
  ingredients?: RecipeIngredient[]
  subRecipeIngredients?: SubRecipeIngredient[]
  laborCost?: AdditionalCost
  operationalCost?: AdditionalCost
  packagingCost?: AdditionalCost
  canBeUsedAsIngredient?: boolean
}

export function RecipeForm({
  mode,
  initialValues,
  onDone,
}: {
  mode: "create" | "edit"
  initialValues?: RecipeFormInitialValues
  onDone?: () => void
}) {
  const { formatCurrency } = useSettings()
  const { ingredients } = useIngredients()
  const { addRecipe, updateRecipe } = useRecipes()
  const { recipeCategories } = useCategories()
  const { toast } = useToast()

  const [recipeName, setRecipeName] = useState("")
  const [recipeCategory, setRecipeCategory] = useState("")
  const [totalYield, setTotalYield] = useState<number>(1)
  const [yieldUnit, setYieldUnit] = useState("serving")
  const [recipeIngredients, setRecipeIngredients] = useState<RecipeIngredient[]>([])
  const [subRecipeIngredients, setSubRecipeIngredients] = useState<SubRecipeIngredient[]>([])
  const [laborCost, setLaborCost] = useState<AdditionalCost>({ amount: 0, notes: "" })
  const [operationalCost, setOperationalCost] = useState<AdditionalCost>({ amount: 0, notes: "" })
  const [packagingCost, setPackagingCost] = useState<AdditionalCost>({ amount: 0, notes: "" })
  const [canBeUsedAsIngredient, setCanBeUsedAsIngredient] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (initialValues) {
      setRecipeName(initialValues.name || "")
      setRecipeCategory(initialValues.category || "")
      setTotalYield(initialValues.totalYield ?? 1)
      setYieldUnit(initialValues.yieldUnit || "serving")
      setRecipeIngredients(initialValues.ingredients || [])
      setSubRecipeIngredients(initialValues.subRecipeIngredients || [])
      setLaborCost(initialValues.laborCost || { amount: 0, notes: "" })
      setOperationalCost(initialValues.operationalCost || { amount: 0, notes: "" })
      setPackagingCost(initialValues.packagingCost || { amount: 0, notes: "" })
      setCanBeUsedAsIngredient(initialValues.canBeUsedAsIngredient || false)
    }
  }, [initialValues])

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
          const found = subRecipeIngredients.find((s) => s.recipeId === recipeId)
          if (found) {
            const unitCost = found.cost / found.quantity
            const newCost = unitCost * newQuantity
            return { ...sub, quantity: newQuantity, cost: newCost }
          }
        }
        return sub
      }),
    )
  }

  const ingredientsCost = recipeIngredients.reduce((sum, ing) => sum + ing.cost, 0)
  const subRecipesCost = subRecipeIngredients.reduce((sum, sub) => sum + sub.cost, 0)
  const packagingIngredientsCost = recipeIngredients
    .filter((ing) => {
      const ingredient = ingredients.find((i) => i.id === ing.ingredientId)
      return ingredient?.category === "Packaging"
    })
    .reduce((sum, ing) => sum + ing.cost, 0)

  const totalCogs =
    ingredientsCost + subRecipesCost + laborCost.amount + operationalCost.amount + packagingCost.amount + packagingIngredientsCost

  const handleSubmit = async () => {
    if (!recipeName.trim() || !recipeCategory.trim() || (recipeIngredients.length === 0 && subRecipeIngredients.length === 0)) {
      toast({ variant: "destructive", title: "Missing info", description: "Please fill required fields and add items" })
      return
    }

    setSubmitting(true)
    try {
      const payload = {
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
      }

      if (mode === "edit" && initialValues?.id) {
        await updateRecipe(initialValues.id, payload)
        toast({ title: "Success", description: "Recipe updated successfully!" })
      } else {
        await addRecipe(payload)
        toast({ title: "Success", description: "Recipe created successfully!" })
      }

      onDone?.()
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to save recipe" })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recipe Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="recipeName">Recipe Name</Label>
                <Input id="recipeName" value={recipeName} onChange={(e) => setRecipeName(e.target.value)} placeholder="e.g., Cappuccino" />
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
              <div className="flex justify-between font-bold text-lg">
                <span>Total COGS:</span>
                <span className="text-primary">{formatCurrency(totalCogs)}</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Cost per {yieldUnit}:</span>
                <span>{formatCurrency(totalCogs / totalYield)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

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

      <div className="flex justify-end gap-4">
        <Button onClick={handleSubmit} disabled={submitting}>
          {submitting ? (mode === "edit" ? "Updating..." : "Saving...") : mode === "edit" ? "Update Recipe" : "Save Recipe"}
        </Button>
      </div>
    </div>
  )
}


