"use client"

import type React from "react"

import { useState, useRef } from "react"
import { MainLayout } from "@/components/main-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { useSettings } from "@/contexts/settings-context"
import { Plus, X, Upload, Store, Cog, Loader2 } from "lucide-react"

export default function SettingsPage() {
  const { restaurantInfo, appSettings, updateRestaurantInfo, updateAppSettings, saveSettings } = useSettings()
  const { toast } = useToast()
  const [newPurchaseUnit, setNewPurchaseUnit] = useState("")
  const [newUsageUnit, setNewUsageUnit] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const currencies = [
    { value: "USD", label: "US Dollar ($)" },
    { value: "EUR", label: "Euro (€)" },
    { value: "GBP", label: "British Pound (£)" },
    { value: "JPY", label: "Japanese Yen (¥)" },
    { value: "IDR", label: "Indonesian Rupiah (Rp)" },
  ]

  const languages = [
    { value: "en", label: "English" },
    { value: "id", label: "Bahasa Indonesia" },
    { value: "es", label: "Español" },
    { value: "fr", label: "Français" },
    { value: "de", label: "Deutsch" },
    { value: "zh", label: "中文" },
    { value: "ja", label: "日本語" },
  ]

  const themes = [
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
    { value: "system", label: "System" },
  ]

  const addPurchaseUnit = () => {
    if (newPurchaseUnit.trim() && !appSettings.purchaseUnits.includes(newPurchaseUnit.trim())) {
      updateAppSettings({
        purchaseUnits: [...appSettings.purchaseUnits, newPurchaseUnit.trim()],
      })
      setNewPurchaseUnit("")
    }
  }

  const removePurchaseUnit = (unit: string) => {
    updateAppSettings({
      purchaseUnits: appSettings.purchaseUnits.filter((u) => u !== unit),
    })
  }

  const addUsageUnit = () => {
    if (newUsageUnit.trim() && !appSettings.usageUnits.includes(newUsageUnit.trim())) {
      updateAppSettings({
        usageUnits: [...appSettings.usageUnits, newUsageUnit.trim()],
      })
      setNewUsageUnit("")
    }
  }

  const removeUsageUnit = (unit: string) => {
    updateAppSettings({
      usageUnits: appSettings.usageUnits.filter((u) => u !== unit),
    })
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const result = await saveSettings()

      if (result.success) {
        toast({
          title: "Settings saved successfully!",
          description: result.message,
        })
      } else {
        toast({
          title: "Failed to save settings",
          description: result.message,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error saving settings",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        // 5MB limit
        toast({
          title: "File too large",
          description: "Please select an image smaller than 5MB.",
          variant: "destructive",
        })
        return
      }

      if (!file.type.startsWith("image/")) {
        toast({
          title: "Invalid file type",
          description: "Please select an image file.",
          variant: "destructive",
        })
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        updateRestaurantInfo({ logo: result })
        toast({
          title: "Logo uploaded",
          description: "Restaurant logo has been updated successfully.",
        })
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Settings</h1>
            <p className="text-muted-foreground mt-1">Manage your restaurant information and application preferences</p>
          </div>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </div>

        <Tabs defaultValue="restaurant" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="restaurant" className="flex items-center gap-2">
              <Store className="h-4 w-4" />
              Restaurant Info
            </TabsTrigger>
            <TabsTrigger value="app" className="flex items-center gap-2">
              <Cog className="h-4 w-4" />
              App Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="restaurant" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Restaurant Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="restaurant-name">Restaurant Name</Label>
                    <Input
                      id="restaurant-name"
                      value={restaurantInfo.name}
                      onChange={(e) => updateRestaurantInfo({ name: e.target.value })}
                      placeholder="Enter restaurant name"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="restaurant-logo">Logo</Label>
                    <div className="flex items-center gap-4">
                      <div className="w-20 h-20 border-2 border-dashed border-muted-foreground/25 rounded-lg flex items-center justify-center overflow-hidden">
                        {restaurantInfo.logo ? (
                          <img
                            src={restaurantInfo.logo || "/placeholder.svg"}
                            alt="Restaurant logo"
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <Upload className="h-8 w-8 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex flex-col gap-2">
                        <Button variant="outline" onClick={() => fileInputRef.current?.click()} type="button">
                          <Upload className="h-4 w-4 mr-2" />
                          Upload Logo
                        </Button>
                        {restaurantInfo.logo && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateRestaurantInfo({ logo: "" })}
                            type="button"
                          >
                            Remove Logo
                          </Button>
                        )}
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Recommended: Square image, max 5MB. Supported formats: JPG, PNG, GIF, WebP
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="restaurant-phone">Phone Number</Label>
                      <Input
                        id="restaurant-phone"
                        value={restaurantInfo.phone}
                        onChange={(e) => updateRestaurantInfo({ phone: e.target.value })}
                        placeholder="Enter phone number"
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="restaurant-email">Email Address</Label>
                      <Input
                        id="restaurant-email"
                        type="email"
                        value={restaurantInfo.email}
                        onChange={(e) => updateRestaurantInfo({ email: e.target.value })}
                        placeholder="Enter email address"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="app" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>General Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="currency">Currency</Label>
                    <Select
                      value={appSettings.currency}
                      onValueChange={(value) => updateAppSettings({ currency: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {currencies.map((currency) => (
                          <SelectItem key={currency.value} value={currency.value}>
                            {currency.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="language">Language</Label>
                    <Select
                      value={appSettings.language}
                      onValueChange={(value) => updateAppSettings({ language: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {languages.map((language) => (
                          <SelectItem key={language.value} value={language.value}>
                            {language.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="theme">Theme</Label>
                    <Select
                      value={appSettings.theme}
                      onValueChange={(value) => updateAppSettings({ theme: value as "light" | "dark" | "system" })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {themes.map((theme) => (
                          <SelectItem key={theme.value} value={theme.value}>
                            {theme.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Units Management</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <Label className="text-base font-medium">Purchase Units</Label>
                    <p className="text-sm text-muted-foreground mb-3">Units used when purchasing ingredients</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {appSettings.purchaseUnits.map((unit) => (
                        <Badge key={unit} variant="secondary" className="flex items-center gap-1">
                          {unit}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-4 w-4 p-0 hover:bg-destructive hover:text-destructive-foreground"
                            onClick={() => removePurchaseUnit(unit)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add new purchase unit"
                        value={newPurchaseUnit}
                        onChange={(e) => setNewPurchaseUnit(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && addPurchaseUnit()}
                      />
                      <Button onClick={addPurchaseUnit} size="sm">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <Label className="text-base font-medium">Usage Units</Label>
                    <p className="text-sm text-muted-foreground mb-3">Units used in recipes and calculations</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {appSettings.usageUnits.map((unit) => (
                        <Badge key={unit} variant="secondary" className="flex items-center gap-1">
                          {unit}
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-4 w-4 p-0 hover:bg-destructive hover:text-destructive-foreground"
                            onClick={() => removeUsageUnit(unit)}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Add new usage unit"
                        value={newUsageUnit}
                        onChange={(e) => setNewUsageUnit(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && addUsageUnit()}
                      />
                      <Button onClick={addUsageUnit} size="sm">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}
