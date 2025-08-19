"use client"

import { useEffect, useState } from "react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { RecipeIngredientSelector } from "@/components/recipe-ingredient-selector"
import { useCategories } from "@/hooks/use-categories"
import { useSettings } from "@/contexts/settings-context"
import { useIngredients } from "@/contexts/ingredients-context"
import { useRecipes } from "@/contexts/recipes-context"
import { useToast } from "@/hooks/use-toast"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

// ... (interfaces remain the same)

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

const formSchema = z.object({
  recipeName: z.string().min(1, "Recipe name is required"),
  recipeCategory: z.string().min(1, "Recipe category is required"),
  totalYield: z.number().min(0.01, "Total yield must be greater than 0"),
  yieldUnit: z.string(),
  canBeUsedAsIngredient: z.boolean(),
})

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

  const [recipeIngredients, setRecipeIngredients] = useState<RecipeIngredient[]>(
    [],
  )
  const [subRecipeIngredients, setSubRecipeIngredients] = useState<
    SubRecipeIngredient[]
  >([])
  const [laborCost, setLaborCost] = useState<AdditionalCost>({
    amount: 0,
    notes: "",
  })
  const [operationalCost, setOperationalCost] = useState<AdditionalCost>({
    amount: 0,
    notes: "",
  })
  const [packagingCost, setPackagingCost] = useState<AdditionalCost>({
    amount: 0,
    notes: "",
  })

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      recipeName: initialValues?.name || "",
      recipeCategory: initialValues?.category || "",
      totalYield: initialValues?.totalYield ?? 1,
      yieldUnit: initialValues?.yieldUnit || "serving",
      canBeUsedAsIngredient: initialValues?.canBeUsedAsIngredient || false,
    },
  })

  const {
    formState: { isSubmitting },
  } = form

  useEffect(() => {
    if (initialValues) {
      form.reset({
        recipeName: initialValues.name || "",
        recipeCategory: initialValues.category || "",
        totalYield: initialValues.totalYield ?? 1,
        yieldUnit: initialValues.yieldUnit || "serving",
        canBeUsedAsIngredient: initialValues.canBeUsedAsIngredient || false,
      })
      setRecipeIngredients(initialValues.ingredients || [])
      setSubRecipeIngredients(initialValues.subRecipeIngredients || [])
      setLaborCost(initialValues.laborCost || { amount: 0, notes: "" })
      setOperationalCost(
        initialValues.operationalCost || { amount: 0, notes: "" },
      )
      setPackagingCost(
        initialValues.packagingCost || { amount: 0, notes: "" },
      )
    }
  }, [initialValues, form])

  // ... (ingredient and sub-recipe handlers remain the same)

  const ingredientsCost = recipeIngredients.reduce(
    (sum, ing) => sum + ing.cost,
    0,
  )
  const subRecipesCost = subRecipeIngredients.reduce(
    (sum, sub) => sum + sub.cost,
    0,
  )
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

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (recipeIngredients.length === 0 && subRecipeIngredients.length === 0) {
      toast({
        variant: "destructive",
        title: "Missing info",
        description: "Please add items to the recipe",
      })
      return
    }

    try {
      const payload = {
        name: values.recipeName,
        category: values.recipeCategory,
        totalYield: values.totalYield,
        yieldUnit: values.yieldUnit,
        totalCogs,
        ingredients: recipeIngredients,
        subRecipeIngredients,
        laborCost,
        operationalCost,
        packagingCost,
        canBeUsedAsIngredient: values.canBeUsedAsIngredient,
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
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save recipe",
      })
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recipe Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="recipeName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Recipe Name</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Cappuccino"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="recipeCategory"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Recipe Category</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {recipeCategories.map((category) => (
                            <SelectItem
                              key={category.id}
                              value={category.name}
                            >
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="totalYield"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total Yield</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          min="0.01"
                          placeholder="1"
                          {...field}
                          onChange={(e) =>
                            field.onChange(Number(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="yieldUnit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Yield Unit</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select unit" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="serving">Serving</SelectItem>
                          <SelectItem value="gram">Gram</SelectItem>
                          <SelectItem value="ml">Milliliter</SelectItem>
                          <SelectItem value="piece">Piece</SelectItem>
                          <SelectItem value="portion">Portion</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="canBeUsedAsIngredient"
                render={({ field }) => (
                  <FormItem className="flex items-center space-x-2">
                    <FormControl>
                      <Input
                        type="checkbox"
                        checked={field.value}
                        onChange={field.onChange}
                        className="rounded border-gray-300"
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Recipe Ingredients</FormLabel>
                      <FormDescription>
                        This recipe can be used in other recipes
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />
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
                  <span>
                    {formatCurrency(
                      packagingCost.amount + packagingIngredientsCost,
                    )}
                  </span>
                </div>
                <hr />
                <div className="flex justify-between font-bold text-lg">
                  <span>Total COGS:</span>
                  <span className="text-primary">
                    {formatCurrency(totalCogs)}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>
                    Cost per {form.getValues("yieldUnit")}:
                  </span>
                  <span>
                    {formatCurrency(
                      totalCogs / form.getValues("totalYield"),
                    )}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <RecipeIngredientSelector
          ingredients={ingredients}
          recipeIngredients={recipeIngredients}
          subRecipeIngredients={subRecipeIngredients}
          onAddIngredient={() => {}}
          onRemoveIngredient={() => {}}
          onUpdateIngredient={() => {}}
          onAddSubRecipe={() => {}}
          onRemoveSubRecipe={() => {}}
          onUpdateSubRecipe={() => {}}
        />

        <div className="flex justify-end gap-4">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? mode === "edit"
                ? "Updating..."
                : "Saving..."
              : mode === "edit"
              ? "Update Recipe"
              : "Save Recipe"}
          </Button>
        </div>
      </form>
    </Form>
  )
}


