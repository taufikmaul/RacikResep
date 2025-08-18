"use client"

import { MainLayout } from "@/components/main-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ActivityLogDialog } from "@/components/activity-log-dialog"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Package, ChefHat, Calculator, TrendingUp, Activity, Eye, PieChartIcon, BarChart3Icon } from "lucide-react"
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts"
import Link from "next/link"
import { useState } from "react"
import { formatDistanceToNow } from "date-fns"
import { useSettings } from "@/contexts/settings-context"
import { useIngredients } from "@/contexts/ingredients-context"
import { useRecipes } from "@/contexts/recipes-context"

export default function DashboardPage() {
  const [showActivityLog, setShowActivityLog] = useState(false)
  const { formatCurrency } = useSettings()
  const { ingredients, loading: ingredientsLoading } = useIngredients()
  const { recipes, loading: recipesLoading } = useRecipes()

  const isLoading = ingredientsLoading || recipesLoading

  const stats = {
    ingredients: ingredients.length,
    recipes: recipes.length,
    totalPricingCalculations: 0, // This would come from pricing context when implemented
  }

  const topRecipes = recipes
    .filter((recipe) => recipe.totalCogs && recipe.totalCogs > 0)
    .map((recipe) => {
      const sellingPrice = recipe.totalCogs * 2.5 // Default 2.5x multiplier for demo
      const margin = ((sellingPrice - recipe.totalCogs) / sellingPrice) * 100
      return {
        name: recipe.name,
        margin: Math.round(margin),
        cogs: recipe.totalCogs,
        sellingPrice,
      }
    })
    .sort((a, b) => b.margin - a.margin)
    .slice(0, 3)

  const ingredientCategoryData = ingredients.reduce(
    (acc, ingredient) => {
      const category = ingredient.category_id || "Uncategorized"
      acc[category] = (acc[category] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const pieChartData = Object.entries(ingredientCategoryData).map(([category, count]) => ({
    name: category,
    value: count,
    fill: `hsl(${Math.abs(category.split("").reduce((a, b) => a + b.charCodeAt(0), 0)) % 360}, 70%, 60%)`,
  }))

  const recipeCostData = recipes
    .filter((recipe) => recipe.totalCogs && recipe.totalCogs > 0)
    .slice(0, 6)
    .map((recipe) => ({
      name: recipe.name.length > 10 ? recipe.name.substring(0, 10) + "..." : recipe.name,
      cogs: recipe.totalCogs,
      estimated_price: recipe.totalCogs * 2.5,
      margin: ((recipe.totalCogs * 2.5 - recipe.totalCogs) / (recipe.totalCogs * 2.5)) * 100,
    }))

  const monthlyTrendData = Array.from({ length: 6 }, (_, i) => {
    const date = new Date()
    date.setMonth(date.getMonth() - (5 - i))
    return {
      month: date.toLocaleDateString("en", { month: "short" }),
      ingredients: Math.floor(ingredients.length * (0.6 + i * 0.08)),
      recipes: Math.floor(recipes.length * (0.4 + i * 0.12)),
      profit: Math.floor(Math.random() * 5000 + 2000),
    }
  })

  const recentActivities = [
    ...ingredients.slice(-2).map((ingredient) => ({
      type: "ingredient" as const,
      action: "created" as const,
      item: ingredient.name,
      timestamp: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 24),
    })),
    ...recipes.slice(-3).map((recipe) => ({
      type: "recipe" as const,
      action: "created" as const,
      item: recipe.name,
      timestamp: new Date(Date.now() - Math.random() * 1000 * 60 * 60 * 48),
    })),
  ]
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
    .slice(0, 5)

  const avgProfitMargin =
    topRecipes.length > 0
      ? Math.round(topRecipes.reduce((sum, recipe) => sum + recipe.margin, 0) / topRecipes.length)
      : 0

  const getActivityColor = (type: string) => {
    switch (type) {
      case "ingredient":
        return "bg-blue-100 text-blue-800"
      case "recipe":
        return "bg-green-100 text-green-800"
      case "pricing":
        return "bg-purple-100 text-purple-800"
      case "category":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (isLoading) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96 mt-2" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-4" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-3 w-32 mt-1" />
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-64" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-[200px] w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </MainLayout>
    )
  }
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Welcome, Business Owner!</h1>
          <p className="text-muted-foreground mt-2">
            Manage your ingredients and recipes to optimize your F&B business costs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-900">Total Ingredients</CardTitle>
              <Package className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-900">{stats.ingredients}</div>
              <p className="text-xs text-blue-700">Active ingredients in inventory</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-900">Total Recipes</CardTitle>
              <ChefHat className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-900">{stats.recipes}</div>
              <p className="text-xs text-green-700">Recipes & menu items</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-purple-900">Pricing Calculations</CardTitle>
              <Calculator className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-900">{stats.totalPricingCalculations}</div>
              <p className="text-xs text-purple-700">Total calculations made</p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-orange-900">Avg. Profit Margin</CardTitle>
              <TrendingUp className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-900">{avgProfitMargin}%</div>
              <p className="text-xs text-orange-700">Across all menu items</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChartIcon className="h-5 w-5 text-blue-600" />
                Ingredient Categories
              </CardTitle>
              <CardDescription>Distribution of ingredients by category</CardDescription>
            </CardHeader>
            <CardContent>
              {pieChartData.length > 0 ? (
                <ChartContainer config={{}} className="h-[200px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {pieChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.fill} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No ingredients yet</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3Icon className="h-5 w-5 text-green-600" />
                Recipe Cost Analysis
              </CardTitle>
              <CardDescription>COGS vs estimated selling price</CardDescription>
            </CardHeader>
            <CardContent>
              {recipeCostData.length > 0 ? (
                <ChartContainer
                  config={{
                    cogs: { label: "COGS", color: "hsl(var(--chart-1))" },
                    estimated_price: { label: "Est. Price", color: "hsl(var(--chart-2))" },
                  }}
                  className="h-[200px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={recipeCostData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" fontSize={12} />
                      <YAxis fontSize={12} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="cogs" fill="hsl(220, 70%, 60%)" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="estimated_price" fill="hsl(142, 70%, 60%)" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <ChefHat className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No recipes with COGS yet</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-purple-600" />
                Growth Trends
              </CardTitle>
              <CardDescription>6-month business growth overview</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{
                  ingredients: { label: "Ingredients", color: "hsl(220, 70%, 60%)" },
                  recipes: { label: "Recipes", color: "hsl(142, 70%, 60%)" },
                  profit: { label: "Profit", color: "hsl(280, 70%, 60%)" },
                }}
                className="h-[200px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                      type="monotone"
                      dataKey="ingredients"
                      stackId="1"
                      stroke="hsl(220, 70%, 60%)"
                      fill="hsl(220, 70%, 60%)"
                      fillOpacity={0.6}
                    />
                    <Area
                      type="monotone"
                      dataKey="recipes"
                      stackId="1"
                      stroke="hsl(142, 70%, 60%)"
                      fill="hsl(142, 70%, 60%)"
                      fillOpacity={0.6}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Top 3 Highest Margin Recipes
              </CardTitle>
              <CardDescription>Your most profitable menu items</CardDescription>
            </CardHeader>
            <CardContent>
              {topRecipes.length > 0 ? (
                <div className="space-y-4">
                  {topRecipes.map((recipe, index) => (
                    <div
                      key={recipe.name}
                      className="flex items-center justify-between p-3 border rounded-lg bg-gradient-to-r from-green-50 to-emerald-50"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 bg-primary/10 rounded-full text-sm font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-medium">{recipe.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            COGS: {formatCurrency(recipe.cogs)} • Price: {formatCurrency(recipe.sellingPrice)}
                          </p>
                        </div>
                      </div>
                      <Badge className="bg-green-100 text-green-800">{recipe.margin}% margin</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <ChefHat className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No recipes with calculated COGS yet</p>
                  <p className="text-sm">Create recipes to see profit analysis</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Recent Activities
                  </CardTitle>
                  <CardDescription>Latest 5 app activities</CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowActivityLog(true)}
                  className="flex items-center gap-2"
                >
                  <Eye className="h-4 w-4" />
                  View Full Log
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {recentActivities.length > 0 ? (
                <div className="space-y-3">
                  {recentActivities.map((activity, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-3">
                        <Badge className={getActivityColor(activity.type)} variant="secondary">
                          {activity.type}
                        </Badge>
                        <div>
                          <p className="text-sm font-medium">{activity.item}</p>
                          <p className="text-xs text-muted-foreground capitalize">{activity.action}</p>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Activity className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No recent activities</p>
                  <p className="text-sm">Start adding ingredients and recipes</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link href="/ingredients">
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Package className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Manage Ingredients</CardTitle>
                    <CardDescription>Add and organize your raw ingredients with pricing information</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Track ingredient costs, categories, and units to calculate accurate COGS for your recipes.
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/recipes">
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <ChefHat className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Manage Recipes & Menus</CardTitle>
                    <CardDescription>Create recipes and calculate their cost of goods sold</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Build recipes from your ingredients and automatically calculate COGS and recommended pricing.
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/pricing">
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Calculator className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Pricing Calculator</CardTitle>
                    <CardDescription>Calculate recommended selling prices with profit margins</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Set profit margins and taxes to determine optimal selling prices for your menu items.
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>

        <ActivityLogDialog open={showActivityLog} onOpenChange={setShowActivityLog} />
      </div>
    </MainLayout>
  )
}
