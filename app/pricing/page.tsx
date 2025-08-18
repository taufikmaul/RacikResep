"use client"

import { useState } from "react"
import { MainLayout } from "@/components/main-layout"
import { DataTable } from "@/components/data-table"
import { PricingDetailDialog } from "@/components/pricing-detail-dialog"
import { AIPriceSuggestions } from "@/components/ai-price-suggestions"
import { PricingHistoryLog } from "@/components/pricing-history-log"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calculator, TrendingUp, Eye, Trash2, History } from "lucide-react"
import { useSettings } from "@/contexts/settings-context"
import { useRecipes } from "@/contexts/recipes-context"

interface SavedPricing {
  id: string
  recipeName: string
  recipeCategory: string
  cogs: number
  profitMargin: number
  taxRate: number
  profitAmount: number
  taxAmount: number
  recommendedPrice: number
  grossProfit: number
  createdAt: string
}

export default function PricingPage() {
  const [selectedRecipeId, setSelectedRecipeId] = useState("")
  const [profitMargin, setProfitMargin] = useState(30)
  const [taxRate, setTaxRate] = useState(10)
  const [customPrice, setCustomPrice] = useState<number | null>(null)
  const [savedPricings, setSavedPricings] = useState<SavedPricing[]>([])

  const { formatCurrency, getCurrencySymbol } = useSettings()
  const { recipes } = useRecipes()

  const availableRecipes = recipes.filter((recipe) => recipe.totalCogs && recipe.totalCogs > 0)
  const selectedRecipe = availableRecipes.find((recipe) => recipe.id === selectedRecipeId)

  const calculatePricing = () => {
    if (!selectedRecipe) return null

    const cogs = selectedRecipe.totalCogs || 0
    let recommendedPrice: number
    let profitAmount: number
    let actualMargin: number

    if (customPrice) {
      recommendedPrice = customPrice
      const subtotalBeforeTax = customPrice / (1 + taxRate / 100)
      const taxAmount = customPrice - subtotalBeforeTax
      profitAmount = subtotalBeforeTax - cogs
      actualMargin = (profitAmount / subtotalBeforeTax) * 100

      return {
        cogs,
        profitAmount,
        taxAmount,
        recommendedPrice,
        grossProfit: profitAmount,
        profitMarginPercent: actualMargin,
        isCustomPrice: true,
      }
    } else {
      profitAmount = (cogs * profitMargin) / 100
      const subtotal = cogs + profitAmount
      const taxAmount = (subtotal * taxRate) / 100
      recommendedPrice = subtotal + taxAmount

      return {
        cogs,
        profitAmount,
        taxAmount,
        recommendedPrice,
        grossProfit: profitAmount,
        profitMarginPercent: profitMargin,
        isCustomPrice: false,
      }
    }
  }

  const pricing = calculatePricing()

  const getPreviousPricing = (recipeName: string) => {
    return savedPricings.find((p) => p.recipeName === recipeName)
  }

  const previousPricing = selectedRecipe ? getPreviousPricing(selectedRecipe.name) : null

  const getPriceChangePercentage = () => {
    if (!pricing || !previousPricing) return null
    const change =
      ((pricing.recommendedPrice - previousPricing.recommendedPrice) / previousPricing.recommendedPrice) * 100
    return change
  }

  const priceChangePercentage = getPriceChangePercentage()

  const handleSavePricing = () => {
    if (!selectedRecipe || !pricing) return

    const newPricing: SavedPricing = {
      id: Date.now().toString(),
      recipeName: selectedRecipe.name,
      recipeCategory: selectedRecipe.category || "Uncategorized",
      cogs: pricing.cogs,
      profitMargin: pricing.profitMarginPercent,
      taxRate,
      profitAmount: pricing.profitAmount,
      taxAmount: pricing.taxAmount,
      recommendedPrice: pricing.recommendedPrice,
      grossProfit: pricing.grossProfit,
      createdAt: new Date().toISOString(),
    }

    setSavedPricings([newPricing, ...savedPricings])

    // Reset form
    setSelectedRecipeId("")
    setProfitMargin(30)
    setTaxRate(10)
    setCustomPrice(null)
  }

  const handleDeletePricing = (id: string) => {
    setSavedPricings(savedPricings.filter((p) => p.id !== id))
  }

  const handleSelectAIPrice = (price: number) => {
    setCustomPrice(price)
    // Calculate the margin that would result from this price
    if (selectedRecipe) {
      const cogs = selectedRecipe.totalCogs || 0
      const subtotalBeforeTax = price / (1 + taxRate / 100)
      const profitAmount = subtotalBeforeTax - cogs
      const margin = (profitAmount / subtotalBeforeTax) * 100
      setProfitMargin(Math.round(margin))
    }
  }

  const pricingColumns = [
    {
      key: "recipeName" as keyof SavedPricing,
      label: "Recipe Name",
      sortable: true,
      render: (value: string, item: SavedPricing) => (
        <div>
          <span className="font-medium">{value}</span>
          <div className="text-sm text-muted-foreground">{item.recipeCategory}</div>
        </div>
      ),
    },
    {
      key: "cogs" as keyof SavedPricing,
      label: `COGS (${getCurrencySymbol()})`,
      sortable: true,
      render: (value: number) => formatCurrency(value),
    },
    {
      key: "profitMargin" as keyof SavedPricing,
      label: "Profit Margin",
      sortable: true,
      render: (value: number) => `${value}%`,
    },
    {
      key: "recommendedPrice" as keyof SavedPricing,
      label: `Selling Price (${getCurrencySymbol()})`,
      sortable: true,
      render: (value: number) => <span className="font-semibold text-primary">{formatCurrency(value)}</span>,
    },
    {
      key: "createdAt" as keyof SavedPricing,
      label: "Date Created",
      sortable: true,
      render: (value: string) => new Date(value).toLocaleDateString(),
    },
    {
      key: "actions" as keyof SavedPricing,
      label: "Actions",
      render: (_: any, item: SavedPricing) => (
        <div className="flex justify-end gap-2">
          <PricingDetailDialog
            pricing={item}
            trigger={
              <Button variant="outline" size="sm">
                <Eye className="h-4 w-4" />
              </Button>
            }
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDeletePricing(item.id)}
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
        <div>
          <h1 className="text-3xl font-bold">Selling Price Calculator</h1>
          <p className="text-muted-foreground mt-1">
            Calculate recommended selling prices based on COGS, profit margins, and taxes
          </p>
        </div>

        <Tabs defaultValue="calculator" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="calculator" className="flex items-center gap-2">
              <Calculator className="h-4 w-4" />
              Price Calculator
            </TabsTrigger>
            <TabsTrigger value="saved" className="flex items-center gap-2">
              <History className="h-4 w-4" />
              Saved Calculations ({savedPricings.length})
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Pricing History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="calculator" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Recipe Selection */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="h-5 w-5" />
                    Recipe Selection
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Select a Recipe to Price</Label>
                    <Select value={selectedRecipeId} onValueChange={setSelectedRecipeId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a recipe" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableRecipes.length > 0 ? (
                          availableRecipes.map((recipe) => (
                            <SelectItem key={recipe.id} value={recipe.id}>
                              {recipe.name} - {recipe.category || "Uncategorized"}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-recipes" disabled>
                            No recipes with calculated COGS available
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedRecipe && (
                    <Card className="bg-muted/50">
                      <CardContent className="pt-4">
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground">COGS per Serving</p>
                          <p className="text-2xl font-bold text-primary">
                            {formatCurrency(selectedRecipe.totalCogs || 0)}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">{selectedRecipe.name}</p>

                          {previousPricing && (
                            <div className="mt-3 pt-3 border-t">
                              <p className="text-xs text-muted-foreground">Previous Price</p>
                              <p className="text-lg font-medium">{formatCurrency(previousPricing.recommendedPrice)}</p>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {availableRecipes.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Calculator className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No recipes available for pricing</p>
                      <p className="text-sm">Create recipes with ingredients first</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* ... existing code for pricing configuration ... */}
            </div>

            {/* AI Price Suggestions */}
            {selectedRecipe && (
              <AIPriceSuggestions
                recipeName={selectedRecipe.name}
                cogs={selectedRecipe.totalCogs || 0}
                currentPrice={previousPricing?.recommendedPrice}
                onSelectPrice={handleSelectAIPrice}
              />
            )}

            {/* ... existing code for pricing results ... */}

            {!selectedRecipe && availableRecipes.length > 0 && (
              <Card className="border-dashed">
                <CardContent className="py-12">
                  <div className="text-center text-muted-foreground">
                    <Calculator className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">Select a recipe to calculate pricing</p>
                    <p className="text-sm mt-1">
                      Choose a recipe from the dropdown above to see pricing recommendations
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="saved" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Saved Price Calculations</CardTitle>
              </CardHeader>
              <CardContent>
                {savedPricings.length > 0 ? (
                  <DataTable
                    data={savedPricings}
                    columns={pricingColumns}
                    searchPlaceholder="Search saved calculations..."
                    defaultItemsPerPage={10}
                  />
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg">No saved calculations yet</p>
                    <p className="text-sm mt-1">Calculate and save pricing to see them here</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <PricingHistoryLog />
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}
