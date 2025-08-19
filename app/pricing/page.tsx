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
import { Input } from "@/components/ui/input"
import { Calculator, TrendingUp, Eye, Trash2, History } from "lucide-react"
import { useSettings } from "@/contexts/settings-context"
import { useRecipes } from "@/contexts/recipes-context"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"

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

  const classifyMargin = (margin: number) => {
    if (margin >= 50) return { label: "Excellent", color: "bg-green-100 text-green-800" }
    if (margin >= 35) return { label: "Good", color: "bg-emerald-100 text-emerald-800" }
    if (margin >= 25) return { label: "Fair", color: "bg-yellow-100 text-yellow-800" }
    if (margin > 0) return { label: "Low", color: "bg-orange-100 text-orange-800" }
    return { label: "Loss", color: "bg-red-100 text-red-800" }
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

              {/* Pricing Configuration */}
              <Card>
                <CardHeader>
                  <CardTitle>Pricing Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="profitMargin">Target Profit Margin</Label>
                        <Badge variant="secondary">{profitMargin}%</Badge>
                      </div>
                      <Slider
                        id="profitMargin"
                        value={[profitMargin]}
                        min={0}
                        max={80}
                        step={1}
                        onValueChange={(v) => setProfitMargin(v[0] ?? 0)}
                      />
                      {pricing && (
                        <div className="text-xs text-muted-foreground">
                          Suggested: {Math.round(((pricing.recommendedPrice - pricing.taxAmount - pricing.cogs) / (pricing.recommendedPrice - pricing.taxAmount)) * 100)}%
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="taxRate">Tax Rate</Label>
                        <Badge variant="secondary">{taxRate}%</Badge>
                      </div>
                      <Slider id="taxRate" value={[taxRate]} min={0} max={25} step={1} onValueChange={(v) => setTaxRate(v[0] ?? 0)} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="customPrice">Custom Selling Price (optional)</Label>
                    <Input
                      id="customPrice"
                      type="number"
                      min={0}
                      value={customPrice ?? ''}
                      onChange={(e) => setCustomPrice(e.target.value === '' ? null : Number.parseFloat(e.target.value) || 0)}
                      placeholder={`e.g., ${formatCurrency((selectedRecipe?.totalCogs || 0) * 2.5)}`}
                    />
                    {customPrice !== null && (
                      <div className="text-xs text-muted-foreground">Custom price overrides margin-based calculation</div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setCustomPrice(null)}
                      disabled={customPrice === null}
                    >
                      Clear Custom Price
                    </Button>
                  </div>
                </CardContent>
              </Card>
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

            {/* Pricing Results */}
            {selectedRecipe && pricing && (
              <Card>
                <CardHeader>
                  <CardTitle>Pricing Results</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded border bg-muted/30">
                      <p className="text-sm text-muted-foreground">COGS</p>
                      <p className="text-lg font-semibold">{formatCurrency(pricing.cogs)}</p>
                    </div>
                    <div className="p-4 rounded border bg-muted/30">
                      <p className="text-sm text-muted-foreground">Profit Amount</p>
                      <p className="text-lg font-semibold">{formatCurrency(pricing.profitAmount)}</p>
                      <p className="text-xs text-muted-foreground">({pricing.profitMarginPercent.toFixed(1)}%)</p>
                    </div>
                    <div className="p-4 rounded border bg-muted/30">
                      <p className="text-sm text-muted-foreground">Tax Amount</p>
                      <p className="text-lg font-semibold">{formatCurrency(pricing.taxAmount)}</p>
                      <p className="text-xs text-muted-foreground">({taxRate}%)</p>
                    </div>
                  </div>
                  <div className="p-4 rounded border bg-primary/5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Recommended Selling Price</p>
                        <p className="text-3xl font-bold text-primary">{formatCurrency(pricing.recommendedPrice)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Margin quality</p>
                        <span className={`text-xs px-2 py-1 rounded ${classifyMargin(pricing.profitMarginPercent).color}`}>
                          {classifyMargin(pricing.profitMarginPercent).label}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button type="button" onClick={handleSavePricing} disabled={!selectedRecipe}>
                      Save Calculation
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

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
