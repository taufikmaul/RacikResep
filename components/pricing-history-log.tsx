"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useSettings } from "@/contexts/settings-context"
import { TrendingUp, TrendingDown, Clock, DollarSign } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface PricingHistoryEntry {
  id: string
  recipeName: string
  previousPrice?: number
  newPrice: number
  previousMargin?: number
  newMargin: number
  changeReason: string
  profitLossPercentage: number
  timestamp: Date
  changedBy: string
}

interface PricingHistoryLogProps {
  recipeName?: string
  maxEntries?: number
}

export function PricingHistoryLog({ recipeName, maxEntries = 10 }: PricingHistoryLogProps) {
  const { formatCurrency } = useSettings()

  const historyEntries: PricingHistoryEntry[] = [
    {
      id: "1",
      recipeName: "Cappuccino",
      previousPrice: 4.2,
      newPrice: 4.5,
      previousMargin: 65,
      newMargin: 68,
      changeReason: "Ingredient cost increase - milk price up 8%",
      profitLossPercentage: 7.1,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      changedBy: "System Auto-adjustment",
    },
    {
      id: "2",
      recipeName: "Latte",
      previousPrice: 5.0,
      newPrice: 4.75,
      previousMargin: 70,
      newMargin: 67,
      changeReason: "Competitive pricing adjustment",
      profitLossPercentage: -5.0,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6),
      changedBy: "Manager",
    },
    {
      id: "3",
      recipeName: "Americano",
      newPrice: 3.25,
      newMargin: 72,
      changeReason: "Initial pricing setup",
      profitLossPercentage: 0,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12),
      changedBy: "System",
    },
    {
      id: "4",
      recipeName: "Cappuccino",
      previousPrice: 4.0,
      newPrice: 4.2,
      previousMargin: 62,
      newMargin: 65,
      changeReason: "Market trend analysis - premium positioning",
      profitLossPercentage: 5.0,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
      changedBy: "AI Suggestion",
    },
    {
      id: "5",
      recipeName: "Mocha",
      previousPrice: 5.5,
      newPrice: 5.25,
      previousMargin: 68,
      newMargin: 65,
      changeReason: "Customer feedback - price sensitivity",
      profitLossPercentage: -4.5,
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 36),
      changedBy: "Manager",
    },
  ]

  const filteredEntries = recipeName
    ? historyEntries.filter((entry) => entry.recipeName === recipeName)
    : historyEntries

  const displayEntries = filteredEntries.slice(0, maxEntries)

  const getProfitLossColor = (percentage: number) => {
    if (percentage > 0) return "text-green-600"
    if (percentage < 0) return "text-red-600"
    return "text-muted-foreground"
  }

  const getProfitLossIcon = (percentage: number) => {
    if (percentage > 0) return <TrendingUp className="h-4 w-4 text-green-600" />
    if (percentage < 0) return <TrendingDown className="h-4 w-4 text-red-600" />
    return <DollarSign className="h-4 w-4 text-muted-foreground" />
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Pricing History Log
          {recipeName && <Badge variant="outline">{recipeName}</Badge>}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-4">
            {displayEntries.map((entry) => (
              <div key={entry.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-medium">{entry.recipeName}</h4>
                    <p className="text-sm text-muted-foreground">{entry.changeReason}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1">
                      {getProfitLossIcon(entry.profitLossPercentage)}
                      <span className={`font-medium ${getProfitLossColor(entry.profitLossPercentage)}`}>
                        {entry.profitLossPercentage > 0 ? "+" : ""}
                        {entry.profitLossPercentage}%
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(entry.timestamp, { addSuffix: true })}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Price Change</p>
                    <div className="flex items-center gap-2">
                      {entry.previousPrice && (
                        <>
                          <span className="line-through text-muted-foreground">
                            {formatCurrency(entry.previousPrice)}
                          </span>
                          <span>→</span>
                        </>
                      )}
                      <span className="font-medium">{formatCurrency(entry.newPrice)}</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Margin Change</p>
                    <div className="flex items-center gap-2">
                      {entry.previousMargin && (
                        <>
                          <span className="line-through text-muted-foreground">{entry.previousMargin}%</span>
                          <span>→</span>
                        </>
                      )}
                      <span className="font-medium">{entry.newMargin}%</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <Badge variant="secondary" className="text-xs">
                    {entry.changedBy}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  )
}
