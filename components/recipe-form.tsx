"use client"

import { useEffect, useState } from "react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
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
import { useRecipes, Recipe, RecipePrice } from "@/contexts/recipes-context"
import { useSalesChannels, SalesChannel } from "@/hooks/use-sales-channels"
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Calculator, Percent, ChevronsRight } from "lucide-react"

// ... (interfaces remain the same)

const formSchema = z.object({
  name: z.string().min(1, "Recipe name is required"),
  category: z.string().min(1, "Recipe category is required"),
  total_yield: z.coerce.number().min(0.01, "Total yield must be greater than 0"),
  yield_unit: z.string(),
  profit_margin: z.coerce.number().min(0).max(1),
  tax_rate: z.coerce.number().min(0).max(1),
  can_be_used_as_ingredient: z.boolean(),
})

export function RecipeForm({
  recipe,
  onDone,
}: {
  recipe?: Recipe
  onDone?: () => void
}) {
  const { formatCurrency } = useSettings()
  const { ingredients } = useIngredients()
  const { addRecipe, updateRecipe, upsertRecipePrice, addPricingHistory } = useRecipes()
  const { recipeCategories } = useCategories()
  const { channels } = useSalesChannels()
  const { toast } = useToast()

  const [recipeIngredients, setRecipeIngredients] = useState(recipe?.ingredients || [])
  const [subRecipeIngredients, setSubRecipeIngredients] = useState(recipe?.subRecipeIngredients || [])
  const [laborCost, setLaborCost] = useState(recipe?.laborCost || { amount: 0, notes: "" })
  const [operationalCost, setOperationalCost] = useState(recipe?.operationalCost || { amount: 0, notes: "" })
  const [packagingCost, setPackagingCost] = useState(recipe?.packagingCost || { amount: 0, notes: "" })
  
  const [pricingDialogChannel, setPricingDialogChannel] = useState<SalesChannel | null>(null)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: recipe?.name || "",
      category: recipe?.category || "",
      total_yield: recipe?.totalYield ?? 1,
      yield_unit: recipe?.yieldUnit || "serving",
      profit_margin: recipe?.profit_margin ?? 0.65,
      tax_rate: recipe?.tax_rate ?? 0.11,
      can_be_used_as_ingredient: recipe?.canBeUsedAsIngredient || false,
    },
  })

  const totalCogs = (
    (recipeIngredients || []).reduce((sum, ing) => sum + ing.cost, 0) +
    (subRecipeIngredients || []).reduce((sum, sub) => sum + sub.cost, 0) +
    (laborCost?.amount || 0) +
    (operationalCost?.amount || 0) +
    (packagingCost?.amount || 0)
  )

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    const payload = { ...values, totalCogs, ingredients: recipeIngredients, subRecipeIngredients, laborCost, operationalCost, packagingCost }
    
    try {
      if (recipe) {
        await updateRecipe(recipe.id, payload)
        toast({ title: "Success", description: "Recipe updated successfully!" })
      } else {
        await addRecipe(payload)
        toast({ title: "Success", description: "Recipe created successfully!" })
      }
      onDone?.()
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Failed to save recipe" })
    }
  }

  const getPriceForChannel = (channelId: string) => {
    return recipe?.prices.find(p => p.channel_id === channelId)?.selling_price
  }

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Tabs defaultValue="details">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="details">Recipe Details</TabsTrigger>
              <TabsTrigger value="pricing" disabled={!recipe}>Pricing Settings</TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="space-y-6">
              {/* Recipe Info Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Recipe Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Form Fields for recipe details */}
                </CardContent>
              </Card>
              {/* Cost Summary Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Cost Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  {/* Cost breakdown */}
                </CardContent>
              </Card>
              {/* Ingredient Selector */}
              <RecipeIngredientSelector
                // ...props
              />
            </TabsContent>

            <TabsContent value="pricing" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Sales Channels Pricing</CardTitle>
                  <CardDescription>
                    Set a different selling price for each sales channel.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {channels.map(channel => (
                    <div key={channel.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{channel.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Platform Fee: {channel.platform_fee_percentage}%
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className="text-lg font-semibold">
                          {formatCurrency(getPriceForChannel(channel.id) ?? 0)}
                        </p>
                        <Button variant="outline" onClick={() => setPricingDialogChannel(channel)}>
                          Set Price
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end gap-4">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? "Saving..." : recipe ? "Update Recipe" : "Save Recipe"}
            </Button>
          </div>
        </form>
      </Form>

      {pricingDialogChannel && recipe && (
        <PricingCalculatorDialog
          open={!!pricingDialogChannel}
          onOpenChange={() => setPricingDialogChannel(null)}
          channel={pricingDialogChannel}
          recipe={recipe}
          totalCogs={totalCogs}
        />
      )}
    </>
  )
}

// New Component: PricingCalculatorDialog
function PricingCalculatorDialog({ open, onOpenChange, channel, recipe, totalCogs }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  channel: SalesChannel
  recipe: Recipe
  totalCogs: number
}) {
  const { formatCurrency } = useSettings()
  const { upsertRecipePrice, addPricingHistory } = useRecipes()
  const { toast } = useToast()
  const [profitMargin, setProfitMargin] = useState(recipe.profit_margin)
  const [taxRate, setTaxRate] = useState(recipe.tax_rate)
  const [sellingPrice, setSellingPrice] = useState(
    recipe.prices.find(p => p.channel_id === channel.id)?.selling_price ?? 0
  )

  const platformFee = channel.platform_fee_percentage / 100
  const profit = sellingPrice * (1 - platformFee) - totalCogs
  const profitAmount = sellingPrice * profitMargin
  
  // Recalculate based on formula: Subtotal = (COGS + Profit) / (1 - PlatformFee)
  const subtotal = (totalCogs + profitAmount) / (1 - platformFee)
  const taxAmount = subtotal * taxRate
  const finalPrice = subtotal + taxAmount

  const handleSavePrice = async () => {
    try {
      const pricePayload = {
        recipe_id: recipe.id,
        channel_id: channel.id,
        selling_price: finalPrice,
      }
      const { id: recipe_price_id } = await upsertRecipePrice(pricePayload)

      const historyPayload = {
        recipe_id: recipe.id,
        recipe_price_id,
        cogs: totalCogs,
        profit_margin: profitMargin,
        tax_rate: taxRate,
        recommended_price: finalPrice,
        change_source: `channel: ${channel.name}`,
        notes: `Price set for ${channel.name}`,
      }
      await addPricingHistory(historyPayload)
      
      toast({ title: "Success", description: `Price for ${channel.name} updated.` })
      onOpenChange(false)
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to save price." })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Set Price for {channel.name}</DialogTitle>
          <DialogDescription>
            Calculate and set the selling price for this recipe on {channel.name}.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {/* Calculator UI */}
          <div className="p-4 border rounded-lg space-y-4">
            <div className="flex justify-between items-center">
              <Label>Profit Margin (%)</Label>
              <Input
                type="number"
                value={profitMargin * 100}
                onChange={(e) => setProfitMargin(Number(e.target.value) / 100)}
                className="w-24"
              />
            </div>
            <div className="flex justify-between items-center">
              <Label>Tax Rate (%)</Label>
              <Input
                type="number"
                value={taxRate * 100}
                onChange={(e) => setTaxRate(Number(e.target.value) / 100)}
                className="w-24"
              />
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">Recommended Selling Price</p>
              <p className="text-3xl font-bold text-primary">{formatCurrency(finalPrice)}</p>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSavePrice}>Save Price</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}


