"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerFooter } from "@/components/ui/drawer"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { RecipeIngredientSelector } from "@/components/recipe-ingredient-selector"
import { useCategories } from "@/hooks/use-categories"
import { useSettings } from "@/contexts/settings-context"
import { useIngredients } from "@/contexts/ingredients-context"
import { useRecipes } from "@/contexts/recipes-context"
import { useToast } from "@/hooks/use-toast"
import { AlertCircle } from "lucide-react"
import { Separator } from "@radix-ui/react-select"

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

interface Recipe {
  id: string
  name: string
  category: string
  totalYield: number
  yieldUnit: string
  totalCogs: number
  ingredients: RecipeIngredient[]
  subRecipeIngredients: SubRecipeIngredient[]
  laborCost: AdditionalCost
  operationalCost: AdditionalCost
  packagingCost: AdditionalCost
  canBeUsedAsIngredient: boolean
}

interface RecipeDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  recipe?: Recipe
  mode: "create" | "edit"
}

export function RecipeDrawer({ open, onOpenChange, recipe, mode }: RecipeDrawerProps) {
  const { formatCurrency } = useSettings()
  const { ingredients } = useIngredients()
  const { addRecipe, updateRecipe, recipes } = useRecipes()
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
  const [errors, setErrors] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const { recipeCategories } = useCategories()

  useEffect(() => {
    if (mode === "edit" && recipe) {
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
    } else {
      // Reset form for create mode
      setRecipeName("")
      setRecipeCategory("")
      setTotalYield(1)
      setYieldUnit("serving")
      setRecipeIngredients([])
      setSubRecipeIngredients([])
      setLaborCost({ amount: 0, notes: "" })
      setOperationalCost({ amount: 0, notes: "" })
      setPackagingCost({ amount: 0, notes: "" })
      setCanBeUsedAsIngredient(false)
    }
    setErrors([])
  }, [mode, recipe, open])

  const validateForm = () => {
    const newErrors: string[] = []

    if (!recipeName.trim()) {
      newErrors.push("Recipe name is required")
    }
    if (!recipeCategory.trim()) {
      newErrors.push("Recipe category is required")
    }
    if (recipeIngredients.length === 0 && subRecipeIngredients.length === 0) {
      newErrors.push("At least one ingredient or recipe is required")
    }
    if (totalYield <= 0) {
      newErrors.push("Total yield must be greater than 0")
    }

    setErrors(newErrors)
    return newErrors.length === 0
  }

  const handleAddIngredient = (recipeIngredient: RecipeIngredient) => {
    setRecipeIngredients([...recipeIngredients, recipeIngredient])
    setErrors([])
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
    setErrors([])
  }

  const handleRemoveSubRecipe = (recipeId: string) => {
    setSubRecipeIngredients(subRecipeIngredients.filter((sub) => sub.recipeId !== recipeId))
  }

  const handleUpdateSubRecipe = (recipeId: string, newQuantity: number) => {
    setSubRecipeIngredients(
      subRecipeIngredients.map((sub) => {
        if (sub.recipeId === recipeId) {
          const foundRecipe = recipes.find((r) => r.id === recipeId)
          if (foundRecipe) {
            const unitCost = foundRecipe.totalCogs / foundRecipe.totalYield
            const newCost = unitCost * newQuantity
            return { ...sub, quantity: newQuantity, cost: newCost }
          }
        }
        return sub
      }),
    )
  }

  const handleSaveRecipe = async () => {
    if (!validateForm()) {
      return
    }

    setIsLoading(true)

    try {
      const recipeData = {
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

      if (mode === "edit" && recipe) {
        await updateRecipe(recipe.id, recipeData)
        toast({
          title: "Success",
          description: "Recipe updated successfully!",
        })
      } else {
        await addRecipe(recipeData)
        toast({
          title: "Success",
          description: "Recipe created successfully!",
        })
      }

      onOpenChange(false)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save recipe. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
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
    ingredientsCost +
    subRecipesCost +
    laborCost.amount +
    operationalCost.amount +
    packagingCost.amount +
    packagingIngredientsCost

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-h-[95vh]">
        <DrawerHeader>
          <DrawerTitle>{mode === "edit" ? "Edit Recipe" : "Create New Recipe"}</DrawerTitle>
        </DrawerHeader>

        <div className="px-4 pb-4 overflow-y-auto">
          {errors.length > 0 && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <ul className="list-disc list-inside">
                  {errors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card>
              <CardContent className="space-y-4">
                <h4 className="scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0">
                  Recipe Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="recipeName">Recipe Name</Label>
                    <Input
                      id="recipeName"
                      value={recipeName}
                      onChange={(e) => setRecipeName(e.target.value)}
                      placeholder="e.g., Cappuccino"
                      className={errors.some((e) => e.includes("name")) ? "border-red-500" : ""}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="recipeCategory">Recipe Category</Label>
                    <Select value={recipeCategory} onValueChange={setRecipeCategory}>
                      <SelectTrigger className={errors.some((e) => e.includes("category")) ? "border-red-500" : ""}>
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
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="canBeUsedAsIngredient"
                    checked={canBeUsedAsIngredient}
                    onChange={(e) => setCanBeUsedAsIngredient(e.target.checked)}
                    className="rounded border-gray-300"
                  />
                  <div className="grid gap-2">
                    <Label htmlFor="terms-2">Recipe Ingredients</Label>
                    <p className="text-muted-foreground text-sm">
                      This recipe can be used in other recipes
                    </p>
                  </div>
                </div>
                <Separator className="my-4" />
                <h4 className="scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0">
                  Recipe Compostion
                </h4>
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
                <Separator className="my-4" />
                <h4 className="scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0">
                  Additional Cost
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-3">
                    <Label htmlFor="laborCost">Labor Cost</Label>
                    <Input
                      id="laborCost"
                      type="number"
                      step="0.01"
                      min="0"
                      value={laborCost.amount}
                      onChange={(e) => setLaborCost({ ...laborCost, amount: Number.parseFloat(e.target.value) || 0 })}
                      placeholder="0.00"
                    />
                    <Input
                      placeholder="Notes (e.g., 15 minutes prep time)"
                      value={laborCost.notes}
                      onChange={(e) => setLaborCost({ ...laborCost, notes: e.target.value })}
                      className="text-sm"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="operationalCost">Operational Cost</Label>
                    <Input
                      id="operationalCost"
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
                      placeholder="Notes (e.g., electricity, gas)"
                      value={operationalCost.notes}
                      onChange={(e) => setOperationalCost({ ...operationalCost, notes: e.target.value })}
                      className="text-sm"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="packagingCost">Additional Packaging</Label>
                    <Input
                      id="packagingCost"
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
                      placeholder="Notes (e.g., special wrapping)"
                      value={packagingCost.notes}
                      onChange={(e) => setPackagingCost({ ...packagingCost, notes: e.target.value })}
                      className="text-sm"
                    />
                  </div>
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
          
        </div>

        <DrawerFooter>
          <div className="flex justify-end gap-4">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveRecipe} disabled={isLoading}>
              {isLoading ? "Saving..." : mode === "edit" ? "Update Recipe" : "Save Recipe"}
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
