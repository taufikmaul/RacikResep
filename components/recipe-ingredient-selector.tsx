"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useSettings } from "@/contexts/settings-context"
import { useRecipes } from "@/contexts/recipes-context"
import { Trash2, Plus, Edit2, Check, X, ChefHat } from "lucide-react"

interface Ingredient {
  id: string
  name: string
  category: string
  purchasePrice: number
  netWeight: number
  purchaseUnit: string
  usageUnit: string
}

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

interface RecipeIngredientSelectorProps {
  ingredients: Ingredient[]
  recipeIngredients: RecipeIngredient[]
  subRecipeIngredients: SubRecipeIngredient[]
  onAddIngredient: (recipeIngredient: RecipeIngredient) => void
  onRemoveIngredient: (ingredientId: string) => void
  onUpdateIngredient: (ingredientId: string, newQuantity: number) => void
  onAddSubRecipe: (subRecipe: SubRecipeIngredient) => void
  onRemoveSubRecipe: (recipeId: string) => void
  onUpdateSubRecipe: (recipeId: string, newQuantity: number) => void
}

export function RecipeIngredientSelector({
  ingredients,
  recipeIngredients,
  subRecipeIngredients,
  onAddIngredient,
  onRemoveIngredient,
  onUpdateIngredient,
  onAddSubRecipe,
  onRemoveSubRecipe,
  onUpdateSubRecipe,
}: RecipeIngredientSelectorProps) {
  const [selectedIngredientId, setSelectedIngredientId] = useState("")
  const [quantity, setQuantity] = useState(0)
  const [editingIngredientId, setEditingIngredientId] = useState<string | null>(null)
  const [editQuantity, setEditQuantity] = useState(0)
  const [selectedRecipeId, setSelectedRecipeId] = useState("")
  const [recipeQuantity, setRecipeQuantity] = useState(0)
  const [editingRecipeId, setEditingRecipeId] = useState<string | null>(null)
  const [editRecipeQuantity, setEditRecipeQuantity] = useState(0)

  const { formatCurrency } = useSettings()
  const { recipes } = useRecipes()

  const calculateIngredientCost = (ingredient: Ingredient, quantity: number) => {
    const unitPrice = ingredient.purchasePrice / ingredient.netWeight
    return unitPrice * quantity
  }

  const handleAddIngredient = () => {
    const ingredient = ingredients.find((ing) => ing.id === selectedIngredientId)
    if (!ingredient || quantity <= 0) return

    const cost = calculateIngredientCost(ingredient, quantity)
    const recipeIngredient: RecipeIngredient = {
      ingredientId: ingredient.id,
      ingredientName: ingredient.name,
      quantity,
      usageUnit: ingredient.usageUnit,
      cost,
    }

    onAddIngredient(recipeIngredient)
    setSelectedIngredientId("")
    setQuantity(0)
  }

  const handleStartEdit = (ingredientId: string, currentQuantity: number) => {
    setEditingIngredientId(ingredientId)
    setEditQuantity(currentQuantity)
  }

  const handleSaveEdit = () => {
    if (editingIngredientId && editQuantity > 0) {
      onUpdateIngredient(editingIngredientId, editQuantity)
    }
    setEditingIngredientId(null)
    setEditQuantity(0)
  }

  const handleCancelEdit = () => {
    setEditingIngredientId(null)
    setEditQuantity(0)
  }

  const handleAddSubRecipe = () => {
    const recipe = recipes.find((r) => r.id === selectedRecipeId)
    if (!recipe || recipeQuantity <= 0) return

    const unitCost = recipe.totalCogs / recipe.totalYield
    const totalCost = unitCost * recipeQuantity

    const subRecipe: SubRecipeIngredient = {
      recipeId: recipe.id,
      recipeName: recipe.name,
      quantity: recipeQuantity,
      unit: recipe.yieldUnit,
      cost: totalCost,
    }

    onAddSubRecipe(subRecipe)
    setSelectedRecipeId("")
    setRecipeQuantity(0)
  }

  const handleStartEditRecipe = (recipeId: string, currentQuantity: number) => {
    setEditingRecipeId(recipeId)
    setEditRecipeQuantity(currentQuantity)
  }

  const handleSaveEditRecipe = () => {
    if (editingRecipeId && editRecipeQuantity > 0) {
      onUpdateSubRecipe(editingRecipeId, editRecipeQuantity)
    }
    setEditingRecipeId(null)
    setEditRecipeQuantity(0)
  }

  const handleCancelEditRecipe = () => {
    setEditingRecipeId(null)
    setEditRecipeQuantity(0)
  }

  const totalCost = recipeIngredients.reduce((sum, ing) => sum + ing.cost, 0)
  const totalSubRecipeCost = subRecipeIngredients.reduce((sum, sub) => sum + sub.cost, 0)

  const availableIngredients = ingredients.filter(
    (ing) => !recipeIngredients.some((recipeIng) => recipeIng.ingredientId === ing.id),
  )

  const availableRecipes = recipes.filter(
    (recipe) => !subRecipeIngredients.some((subRecipe) => subRecipe.recipeId === recipe.id),
  )

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recipe Composition</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <Tabs defaultValue="ingredients" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="ingredients">Main Ingredients</TabsTrigger>
            <TabsTrigger value="recipes">Recipe Ingredients</TabsTrigger>
          </TabsList>

          <TabsContent value="ingredients" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 bg-muted/30 rounded-lg">
              <div className="space-y-2">
                <Label className="text-sm">Select Ingredient</Label>
                <Select value={selectedIngredientId} onValueChange={setSelectedIngredientId}>
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Choose ingredient" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableIngredients.map((ingredient) => (
                      <SelectItem key={ingredient.id} value={ingredient.id}>
                        <div className="flex flex-col">
                          <span>{ingredient.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatCurrency(ingredient.purchasePrice / ingredient.netWeight)}/{ingredient.usageUnit}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm">Quantity</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={quantity}
                  onChange={(e) => setQuantity(Number.parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  className="h-9"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm">Unit</Label>
                <div className="h-9 px-3 py-2 bg-muted rounded-md text-sm flex items-center">
                  {selectedIngredientId
                    ? ingredients.find((ing) => ing.id === selectedIngredientId)?.usageUnit || "unit"
                    : "unit"}
                </div>
              </div>

              <div className="flex items-end">
                <Button
                  onClick={handleAddIngredient}
                  disabled={!selectedIngredientId || quantity <= 0}
                  size="sm"
                  className="w-full h-9"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>
            </div>

            {recipeIngredients.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No main ingredients added yet.</p>
                <p className="text-sm text-muted-foreground mt-1">Select ingredients above to build your recipe.</p>
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ingredient</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Quantity Used</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recipeIngredients.map((recipeIngredient) => {
                      const ingredient = ingredients.find((ing) => ing.id === recipeIngredient.ingredientId)
                      const isEditing = editingIngredientId === recipeIngredient.ingredientId

                      return (
                        <TableRow key={recipeIngredient.ingredientId}>
                          <TableCell className="font-medium">{recipeIngredient.ingredientName}</TableCell>
                          <TableCell>
                            <Badge variant={ingredient?.category === "Packaging" ? "secondary" : "outline"}>
                              {ingredient?.category || "Unknown"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {isEditing ? (
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  value={editQuantity}
                                  onChange={(e) => setEditQuantity(Number.parseFloat(e.target.value) || 0)}
                                  className="w-20 h-8"
                                />
                                <span className="text-sm text-muted-foreground">{recipeIngredient.usageUnit}</span>
                              </div>
                            ) : (
                              <span>
                                {recipeIngredient.quantity} {recipeIngredient.usageUnit}
                              </span>
                            )}
                          </TableCell>
                          <TableCell>{formatCurrency(recipeIngredient.cost)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              {isEditing ? (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleSaveEdit}
                                    className="h-8 w-8 p-0 bg-transparent"
                                  >
                                    <Check className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleCancelEdit}
                                    className="h-8 w-8 p-0 bg-transparent"
                                  >
                                    <X className="h-3 w-3" />
                                  </Button>
                                </>
                              ) : (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() =>
                                      handleStartEdit(recipeIngredient.ingredientId, recipeIngredient.quantity)
                                    }
                                    className="h-8 w-8 p-0"
                                  >
                                    <Edit2 className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onRemoveIngredient(recipeIngredient.ingredientId)}
                                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>

                <div className="mt-4 p-4 bg-primary/5 rounded-lg">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Main Ingredients COGS</p>
                    <p className="text-2xl font-bold text-primary">{formatCurrency(totalCost)}</p>
                  </div>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="recipes" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-4 bg-muted/30 rounded-lg">
              <div className="space-y-2">
                <Label className="text-sm">Select Recipe</Label>
                <Select value={selectedRecipeId} onValueChange={setSelectedRecipeId}>
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Choose recipe" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableRecipes.map((recipe) => (
                      <SelectItem key={recipe.id} value={recipe.id}>
                        <div className="flex flex-col">
                          <span>{recipe.name}</span>
                          <span className="text-xs text-muted-foreground">
                            {formatCurrency(recipe.totalCogs / recipe.totalYield)}/{recipe.yieldUnit}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm">Quantity</Label>
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  value={recipeQuantity}
                  onChange={(e) => setRecipeQuantity(Number.parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  className="h-9"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm">Unit</Label>
                <div className="h-9 px-3 py-2 bg-muted rounded-md text-sm flex items-center">
                  {selectedRecipeId ? recipes.find((r) => r.id === selectedRecipeId)?.yieldUnit || "unit" : "unit"}
                </div>
              </div>

              <div className="flex items-end">
                <Button
                  onClick={handleAddSubRecipe}
                  disabled={!selectedRecipeId || recipeQuantity <= 0}
                  size="sm"
                  className="w-full h-9"
                >
                  <ChefHat className="h-4 w-4 mr-1" />
                  Add Recipe
                </Button>
              </div>
            </div>

            {subRecipeIngredients.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No recipe ingredients added yet.</p>
                <p className="text-sm text-muted-foreground mt-1">Select recipes above to use as ingredients.</p>
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Recipe</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Quantity Used</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subRecipeIngredients.map((subRecipe) => {
                      const recipe = recipes.find((r) => r.id === subRecipe.recipeId)
                      const isEditing = editingRecipeId === subRecipe.recipeId

                      return (
                        <TableRow key={subRecipe.recipeId}>
                          <TableCell className="font-medium">{subRecipe.recipeName}</TableCell>
                          <TableCell>
                            <Badge variant="default">{recipe?.category || "Recipe"}</Badge>
                          </TableCell>
                          <TableCell>
                            {isEditing ? (
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  value={editRecipeQuantity}
                                  onChange={(e) => setEditRecipeQuantity(Number.parseFloat(e.target.value) || 0)}
                                  className="w-20 h-8"
                                />
                                <span className="text-sm text-muted-foreground">{subRecipe.unit}</span>
                              </div>
                            ) : (
                              <span>
                                {subRecipe.quantity} {subRecipe.unit}
                              </span>
                            )}
                          </TableCell>
                          <TableCell>{formatCurrency(subRecipe.cost)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              {isEditing ? (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleSaveEditRecipe}
                                    className="h-8 w-8 p-0 bg-transparent"
                                  >
                                    <Check className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleCancelEditRecipe}
                                    className="h-8 w-8 p-0 bg-transparent"
                                  >
                                    <X className="h-3 w-3" />
                                  </Button>
                                </>
                              ) : (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleStartEditRecipe(subRecipe.recipeId, subRecipe.quantity)}
                                    className="h-8 w-8 p-0"
                                  >
                                    <Edit2 className="h-3 w-3" />
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onRemoveSubRecipe(subRecipe.recipeId)}
                                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>

                <div className="mt-4 p-4 bg-secondary/20 rounded-lg">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">Recipe Ingredients COGS</p>
                    <p className="text-2xl font-bold text-secondary-foreground">{formatCurrency(totalSubRecipeCost)}</p>
                  </div>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
