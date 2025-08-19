"use client"

import type React from "react"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { AuthGuard } from "@/components/auth-guard"
import { useAuth } from "@/contexts/auth-context"
import { useSettings } from "@/contexts/settings-context"
import { useAuth } from "@/contexts/auth-context"
import {
  LayoutDashboard,
  Package,
  ChefHat,
  Calculator,
  LogOut,
  Menu,
  Plus,
  FolderOpen,
  ChevronDown,
  ChevronRight,
  Settings,
  Store,
  BarChart3,
  FileText,
  TrendingUp,
} from "lucide-react"

interface SubMenuItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
}

interface NavigationItem {
  name: string
  href?: string
  icon: React.ComponentType<{ className?: string }>
  subItems?: SubMenuItem[]
}

const navigation: NavigationItem[] = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Inventory",
    icon: Package,
    subItems: [
      {
        name: "All Ingredients",
        href: "/ingredients",
        icon: Package,
      },
      {
        name: "Categories",
        href: "/ingredients/categories",
        icon: FolderOpen,
      },
    ],
  },
  {
    name: "Recipes & Menu",
    icon: ChefHat,
    subItems: [
      {
        name: "All Recipes",
        href: "/recipes",
        icon: ChefHat,
      },
      {
        name: "Categories",
        href: "/recipes/categories",
        icon: FolderOpen,
      },
    ],
  },
  {
    name: "Pricing & Analytics",
    icon: TrendingUp,
    subItems: [
      {
        name: "Price Calculator",
        href: "/pricing",
        icon: Calculator,
      },
      {
        name: "Cost Analysis",
        href: "/pricing?tab=analysis",
        icon: BarChart3,
      },
      {
        name: "Profit Reports",
        href: "/pricing?tab=reports",
        icon: FileText,
      },
    ],
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
  },
]

interface MainLayoutProps {
  children: React.ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [expandedItems, setExpandedItems] = useState<string[]>([])
  const { restaurantInfo } = useSettings()
  const { signOut, user, loading } = useAuth()

  useEffect(() => {
    if (!loading && !user) {
      window.location.href = "/login"
    }
  }, [loading, user])

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed)
    if (!isCollapsed) {
      setExpandedItems([])
    }
  }

  const toggleSubmenu = (itemName: string) => {
    if (isCollapsed) return

    setExpandedItems((prev) =>
      prev.includes(itemName) ? prev.filter((name) => name !== itemName) : [...prev, itemName],
    )
  }

  const isSubmenuExpanded = (itemName: string) => expandedItems.includes(itemName)

  const isItemActive = (item: NavigationItem) => {
    if (item.href) {
      return pathname === item.href
    }
    return item.subItems?.some(
      (subItem) => pathname === subItem.href || pathname.startsWith(subItem.href.split("?")[0]),
    )
  }

  const isSubItemActive = (subItem: SubMenuItem) => {
    const basePath = subItem.href.split("?")[0]
    return pathname === subItem.href || pathname.startsWith(basePath)
  }

  if (loading) {
    return <div className="p-6">Loading...</div>
  }

  return (
    <AuthGuard>
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div
        className={cn(
          "bg-card border-r border-border flex flex-col transition-all duration-300",
          isCollapsed ? "w-16" : "w-64",
        )}
      >
        {/* Logo and Toggle */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center gap-3">
              {restaurantInfo.logo ? (
                <img
                  src={restaurantInfo.logo || "/placeholder.svg"}
                  alt={`${restaurantInfo.name} logo`}
                  className="w-8 h-8 rounded-lg object-cover"
                />
              ) : (
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Store className="h-5 w-5 text-primary" />
                </div>
              )}
              <div>
                <h1 className="text-lg font-bold text-primary">{restaurantInfo.name}</h1>
                <p className="text-xs text-muted-foreground">RacikResep</p>
              </div>
            </div>
          )}
          <Button variant="ghost" size="sm" onClick={toggleSidebar} className="h-8 w-8 p-0">
            <Menu className="h-4 w-4" />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2 space-y-1">
          {navigation.map((item) => {
            const isActive = isItemActive(item)
            const hasSubItems = item.subItems && item.subItems.length > 0
            const isExpanded = isSubmenuExpanded(item.name)

            return (
              <div key={item.name}>
                {/* Main menu item */}
                {item.href ? (
                  <Link href={item.href}>
                    <Button
                      variant={isActive ? "default" : "ghost"}
                      className={cn(
                        "w-full gap-3 transition-all",
                        isCollapsed ? "justify-center px-2" : "justify-start",
                        isActive && "bg-primary text-primary-foreground",
                      )}
                    >
                      <item.icon className="h-5 w-5 flex-shrink-0" />
                      {!isCollapsed && <span className="truncate">{item.name}</span>}
                    </Button>
                  </Link>
                ) : (
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    onClick={() => toggleSubmenu(item.name)}
                    className={cn(
                      "w-full gap-3 transition-all",
                      isCollapsed ? "justify-center px-2" : "justify-start",
                      isActive && "bg-primary text-primary-foreground",
                    )}
                  >
                    <item.icon className="h-5 w-5 flex-shrink-0" />
                    {!isCollapsed && (
                      <>
                        <span className="truncate flex-1 text-left">{item.name}</span>
                        {hasSubItems && (
                          <div className="flex-shrink-0">
                            {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                          </div>
                        )}
                      </>
                    )}
                  </Button>
                )}

                {/* Submenu items */}
                {hasSubItems && isExpanded && !isCollapsed && (
                  <div className="ml-4 mt-1 space-y-1">
                    {item.subItems!.map((subItem) => {
                      const isSubActive = isSubItemActive(subItem)
                      return (
                        <Link key={subItem.name} href={subItem.href}>
                          <Button
                            variant={isSubActive ? "default" : "ghost"}
                            size="sm"
                            className={cn(
                              "w-full justify-start gap-3 text-sm",
                              isSubActive && "bg-primary text-primary-foreground",
                            )}
                          >
                            <subItem.icon className="h-4 w-4" />
                            {subItem.name}
                        </Link>
                onClick={handleLogout}
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        {/* Logout */}
        <div className="p-2 border-t border-border">
          <Button
            onClick={async () => {
              await signOut()
              window.location.href = "/login"
            }}
            variant="ghost"
            className={cn(
              "w-full gap-3 text-muted-foreground hover:text-foreground transition-all",
              isCollapsed ? "justify-center px-2" : "justify-start",
            )}
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {!isCollapsed && <span className="truncate">Logout</span>}
          </Button>
        </div>
      </div>
    </AuthGuard>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  )
}
