"use client"

import { useMemo } from "react"
import { MainLayout } from "@/components/main-layout"
import { DataTable } from "@/components/data-table"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { useSettings } from "@/contexts/settings-context"
import { useRecipes } from "@/contexts/recipes-context"
import { useSalesChannels } from "@/hooks/use-sales-channels"
import { usePricingHistory } from "@/hooks/use-pricing-history"
import { BarChart, History } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export default function PricingDashboardPage() {
  const { formatCurrency } = useSettings()
  const { recipes, loading: recipesLoading } = useRecipes()
  const { channels, loading: channelsLoading } = useSalesChannels()
  const { history, loading: historyLoading } = usePricingHistory()

  const priceMatrixColumns = useMemo(() => {
    const dynamicColumns = channels.map(channel => ({
      key: channel.id,
      label: channel.name,
      render: (_: any, item: any) => {
        const price = item.prices[channel.id]
        return price ? formatCurrency(price) : <span className="text-muted-foreground">-</span>
      }
    }))

    return [
      {
        key: "recipeName",
        label: "Recipe",
        render: (value: string) => <span className="font-medium">{value}</span>
      },
      ...dynamicColumns
    ]
  }, [channels, formatCurrency])

  const priceMatrixData = useMemo(() => {
    return recipes.map(recipe => {
      const pricesByChannel: { [key: string]: number } = {}
      recipe.prices.forEach(price => {
        pricesByChannel[price.channel_id] = price.selling_price
      })
      return {
        recipeName: recipe.name,
        prices: pricesByChannel
      }
    })
  }, [recipes])

  const historyColumns = [
    { 
      key: "created_at", 
      label: "Date",
      render: (value: string) => formatDistanceToNow(new Date(value), { addSuffix: true })
    },
    { key: "recipeName", label: "Recipe" },
    { key: "channelName", label: "Channel" },
    { 
      key: "recommended_price", 
      label: "New Price",
      render: (value: number) => formatCurrency(value)
    },
    { 
      key: "cogs", 
      label: "COGS",
      render: (value: number) => formatCurrency(value)
    },
    { 
      key: "profit_margin", 
      label: "Profit Margin",
      render: (value: number) => `${(value * 100).toFixed(0)}%`
    },
    { key: "change_source", label: "Source" },
  ]

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Pricing Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Analyze your pricing strategy across all recipes and sales channels.
          </p>
        </div>

        <Tabs defaultValue="matrix">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="matrix">
              <BarChart className="h-4 w-4 mr-2" />
              Pricing Matrix
            </TabsTrigger>
            <TabsTrigger value="history">
              <History className="h-4 w-4 mr-2" />
              Global Pricing History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="matrix" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Recipe vs. Channel Pricing</CardTitle>
                <CardDescription>
                  An overview of your selling prices for each recipe on every sales channel.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DataTable
                  data={priceMatrixData}
                  columns={priceMatrixColumns}
                  loading={recipesLoading || channelsLoading}
                  searchPlaceholder="Search recipes..."
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>All Pricing Changes</CardTitle>
                <CardDescription>
                  A complete log of every price update made across your account.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <DataTable
                  data={history}
                  columns={historyColumns}
                  loading={historyLoading}
                  searchPlaceholder="Search history..."
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}
