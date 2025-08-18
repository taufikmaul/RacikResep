"use client"

import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { formatDistanceToNow } from "date-fns"

interface Activity {
  id: string
  type: "ingredient" | "recipe" | "pricing" | "category"
  action: "created" | "updated" | "deleted"
  item: string
  timestamp: Date
  details?: string
}

interface ActivityLogDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ActivityLogDialog({ open, onOpenChange }: ActivityLogDialogProps) {
  const activities: Activity[] = [
    {
      id: "1",
      type: "ingredient",
      action: "created",
      item: "Premium Coffee Beans",
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      details: "Added with price $12.50/kg",
    },
    {
      id: "2",
      type: "recipe",
      action: "updated",
      item: "Cappuccino",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
      details: "Updated ingredient quantities",
    },
    {
      id: "3",
      type: "pricing",
      action: "created",
      item: "Latte Pricing",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4),
      details: "Set selling price to $4.50 with 65% margin",
    },
    {
      id: "4",
      type: "category",
      action: "created",
      item: "Dairy Products",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6),
      details: "New ingredient category",
    },
    {
      id: "5",
      type: "ingredient",
      action: "updated",
      item: "Whole Milk",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 8),
      details: "Price updated to $3.20/L",
    },
    {
      id: "6",
      type: "recipe",
      action: "created",
      item: "Americano",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12),
      details: "New recipe with COGS $0.85",
    },
    {
      id: "7",
      type: "pricing",
      action: "updated",
      item: "Espresso Pricing",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 18),
      details: "Margin adjusted to 70%",
    },
    {
      id: "8",
      type: "ingredient",
      action: "deleted",
      item: "Old Sugar Brand",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
      details: "Replaced with new supplier",
    },
    {
      id: "9",
      type: "category",
      action: "updated",
      item: "Beverages",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 30),
      details: "Updated category description",
    },
    {
      id: "10",
      type: "recipe",
      action: "updated",
      item: "Mocha",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 36),
      details: "Optimized chocolate ratio",
    },
  ]

  const getActivityColor = (type: Activity["type"]) => {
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

  const getActionColor = (action: Activity["action"]) => {
    switch (action) {
      case "created":
        return "bg-emerald-100 text-emerald-800"
      case "updated":
        return "bg-amber-100 text-amber-800"
      case "deleted":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="max-w-2xl mx-auto max-h-[80vh]">
        <DrawerHeader>
          <DrawerTitle>Complete Activity Log</DrawerTitle>
        </DrawerHeader>
        <ScrollArea className="h-[60vh] px-4">
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="border rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Badge className={getActivityColor(activity.type)}>{activity.type}</Badge>
                    <Badge className={getActionColor(activity.action)}>{activity.action}</Badge>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                  </span>
                </div>
                <div>
                  <h4 className="font-medium">{activity.item}</h4>
                  {activity.details && <p className="text-sm text-muted-foreground">{activity.details}</p>}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </DrawerContent>
    </Drawer>
  )
}
