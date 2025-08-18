"use client"

import type React from "react"

import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useSettings } from "@/contexts/settings-context"
import { Eye, DollarSign, Calculator, TrendingUp, Receipt } from "lucide-react"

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

interface PricingDetailDialogProps {
  pricing: SavedPricing
  trigger?: React.ReactNode
}

export function PricingDetailDialog({ pricing, trigger }: PricingDetailDialogProps) {
  const { formatCurrency } = useSettings()

  return (
    <Drawer>
      <DrawerTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Eye className="h-4 w-4" />
          </Button>
        )}
      </DrawerTrigger>
      <DrawerContent className="sm:max-w-[600px] mx-auto">
        <DrawerHeader>
          <DrawerTitle className="flex items-center gap-2">
            <Receipt className="h-5 w-5" />
            Pricing Details - {pricing.recipeName}
          </DrawerTitle>
        </DrawerHeader>

        <div className="space-y-6 px-4 pb-4">
          {/* Recipe Info */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">{pricing.recipeName}</h3>
              <Badge variant="secondary">{pricing.recipeCategory}</Badge>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Calculated on</p>
              <p className="text-sm font-medium">{new Date(pricing.createdAt).toLocaleDateString()}</p>
            </div>
          </div>

          {/* Pricing Breakdown */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <Calculator className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Cost of Goods Sold</p>
              <p className="text-xl font-semibold">{formatCurrency(pricing.cogs)}</p>
            </div>

            <div className="text-center p-4 bg-green-50 rounded-lg">
              <TrendingUp className="h-6 w-6 mx-auto mb-2 text-green-600" />
              <p className="text-sm text-muted-foreground">Profit Amount</p>
              <p className="text-xl font-semibold text-green-600">{formatCurrency(pricing.profitAmount)}</p>
              <p className="text-xs text-muted-foreground">({pricing.profitMargin}%)</p>
            </div>

            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <Receipt className="h-6 w-6 mx-auto mb-2 text-orange-600" />
              <p className="text-sm text-muted-foreground">Tax Amount</p>
              <p className="text-xl font-semibold text-orange-600">{formatCurrency(pricing.taxAmount)}</p>
              <p className="text-xs text-muted-foreground">({pricing.taxRate}%)</p>
            </div>

            <div className="text-center p-4 bg-primary/10 rounded-lg">
              <DollarSign className="h-6 w-6 mx-auto mb-2 text-primary" />
              <p className="text-sm text-muted-foreground">Gross Profit</p>
              <p className="text-xl font-semibold text-primary">{formatCurrency(pricing.grossProfit)}</p>
            </div>
          </div>

          {/* Recommended Price */}
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="pt-6">
              <div className="text-center">
                <p className="text-lg text-muted-foreground">Recommended Selling Price</p>
                <p className="text-4xl font-bold text-primary">{formatCurrency(pricing.recommendedPrice)}</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Includes COGS, {pricing.profitMargin}% profit margin, and {pricing.taxRate}% tax
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Analysis */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="p-3 bg-muted/30 rounded">
              <p className="font-medium">Profit Margin</p>
              <p className="text-muted-foreground">
                {((pricing.grossProfit / pricing.recommendedPrice) * 100).toFixed(1)}% of selling price
              </p>
            </div>
            <div className="p-3 bg-muted/30 rounded">
              <p className="font-medium">COGS Ratio</p>
              <p className="text-muted-foreground">
                {((pricing.cogs / pricing.recommendedPrice) * 100).toFixed(1)}% of selling price
              </p>
            </div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
