"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useSettings } from "@/contexts/settings-context"
import { Sparkles, TrendingUp, TrendingDown, Minus } from "lucide-react"

interface AIPriceSuggestion {
  price: number
  strategy: string
  reasoning: string
  marketPosition: "premium" | "competitive" | "value"
  confidence: number
}

interface AIPriceSuggestionsProps {
  recipeName: string
  cogs: number
  currentPrice?: number
  onSelectPrice: (price: number) => void
}

export function AIPriceSuggestions({ recipeName, cogs, currentPrice, onSelectPrice }: AIPriceSuggestionsProps) {
  const { formatCurrency } = useSettings()

  const suggestions: AIPriceSuggestion[] = [
    {
      price: cogs * 2.8,
      strategy: "Premium Positioning",
      reasoning: "Based on specialty coffee market trends, customers are willing to pay premium for quality",
      marketPosition: "premium",
      confidence: 85,
    },
    {
      price: cogs * 2.2,
      strategy: "Competitive Market",
      reasoning: "Aligned with local competitor pricing while maintaining healthy margins",
      marketPosition: "competitive",
      confidence: 92,
    },
    {
      price: cogs * 1.8,
      strategy: "Value Strategy",
      reasoning: "Attractive pricing to capture price-sensitive customers and increase volume",
      marketPosition: "value",
      confidence: 78,
    },
  ]

  const getPositionColor = (position: string) => {
    switch (position) {
      case "premium":
        return "bg-purple-100 text-purple-800"
      case "competitive":
        return "bg-blue-100 text-blue-800"
      case "value":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getChangeIcon = (suggestionPrice: number) => {
    if (!currentPrice) return <Minus className="h-4 w-4" />
    if (suggestionPrice > currentPrice) return <TrendingUp className="h-4 w-4 text-green-600" />
    if (suggestionPrice < currentPrice) return <TrendingDown className="h-4 w-4 text-red-600" />
    return <Minus className="h-4 w-4" />
  }

  const getChangePercentage = (suggestionPrice: number) => {
    if (!currentPrice) return null
    const change = ((suggestionPrice - currentPrice) / currentPrice) * 100
    return change.toFixed(1)
  }

  return (
    <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-blue-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-purple-600" />
          AI Price Suggestions for {recipeName}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {suggestions.map((suggestion, index) => (
            <div key={index} className="border rounded-lg p-4 bg-white/80 hover:bg-white transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Badge className={getPositionColor(suggestion.marketPosition)}>{suggestion.strategy}</Badge>
                  <Badge variant="outline">{suggestion.confidence}% confidence</Badge>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1">
                    {getChangeIcon(suggestion.price)}
                    <span className="text-2xl font-bold text-primary">{formatCurrency(suggestion.price)}</span>
                  </div>
                  {currentPrice && (
                    <div className="text-sm text-muted-foreground">
                      {getChangePercentage(suggestion.price)}% vs current
                    </div>
                  )}
                </div>
              </div>

              <p className="text-sm text-muted-foreground mb-3">{suggestion.reasoning}</p>

              <div className="flex items-center justify-between">
                <div className="text-sm">
                  <span className="text-muted-foreground">Margin: </span>
                  <span className="font-medium">
                    {(((suggestion.price - cogs) / suggestion.price) * 100).toFixed(1)}%
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSelectPrice(suggestion.price)}
                  className="hover:bg-purple-50"
                >
                  Use This Price
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
