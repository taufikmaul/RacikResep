"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { MainLayout } from "@/components/main-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { useSettings } from "@/contexts/settings-context"
import { CURRENCIES, LANGUAGES, THEMES } from "@/lib/constants"
import { Plus, X, Upload, Store, Cog, Loader2 } from "lucide-react"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

const formSchema = z.object({
  restaurantName: z.string().min(1, "Restaurant name is required"),
  restaurantPhone: z.string().optional(),
  restaurantEmail: z.string().email("Invalid email address").optional(),
  currency: z.string(),
  language: z.string(),
  theme: z.enum(["light", "dark", "system"]),
})

export default function SettingsPage() {
  const {
    restaurantInfo,
    appSettings,
    updateRestaurantInfo,
    updateAppSettings,
    saveSettings,
  } = useSettings()
  const { toast } = useToast()
  const [newPurchaseUnit, setNewPurchaseUnit] = useState("")
  const [newUsageUnit, setNewUsageUnit] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      restaurantName: restaurantInfo.name,
      restaurantPhone: restaurantInfo.phone,
      restaurantEmail: restaurantInfo.email,
      currency: appSettings.currency,
      language: appSettings.language,
      theme: appSettings.theme,
    },
  })

  const {
    formState: { isSubmitting },
  } = form

  useEffect(() => {
    form.reset({
      restaurantName: restaurantInfo.name,
      restaurantPhone: restaurantInfo.phone,
      restaurantEmail: restaurantInfo.email,
      currency: appSettings.currency,
      language: appSettings.language,
      theme: appSettings.theme,
    })
  }, [restaurantInfo, appSettings, form])

  const addPurchaseUnit = () => {
    if (
      newPurchaseUnit.trim() &&
      !appSettings.purchaseUnits.includes(newPurchaseUnit.trim())
    ) {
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
    if (
      newUsageUnit.trim() &&
      !appSettings.usageUnits.includes(newUsageUnit.trim())
    ) {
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

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    updateRestaurantInfo({
      name: values.restaurantName,
      phone: values.restaurantPhone,
      email: values.restaurantEmail,
    })
    updateAppSettings({
      currency: values.currency,
      language: values.language,
      theme: values.theme,
    })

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
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Settings</h1>
              <p className="text-muted-foreground mt-1">
                Manage your restaurant information and application preferences
              </p>
            </div>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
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
              <TabsTrigger
                value="restaurant"
                className="flex items-center gap-2"
              >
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
                  <FormField
                    control={form.control}
                    name="restaurantName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Restaurant Name</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter restaurant name"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormItem>
                    <FormLabel>Logo</FormLabel>
                    <FormControl>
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
                          <Button
                            variant="outline"
                            onClick={() => fileInputRef.current?.click()}
                            type="button"
                          >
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
                    </FormControl>
                    <FormDescription>
                      Recommended: Square image, max 5MB. Supported formats:
                      JPG, PNG, GIF, WebP
                    </FormDescription>
                  </FormItem>

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="restaurantPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter phone number"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="restaurantEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="Enter email address"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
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
                    <FormField
                      control={form.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Currency</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {CURRENCIES.map((currency) => (
                                <SelectItem
                                  key={currency.value}
                                  value={currency.value}
                                >
                                  {currency.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="language"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Language</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {LANGUAGES.map((language) => (
                                <SelectItem
                                  key={language.value}
                                  value={language.value}
                                >
                                  {language.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="theme"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Theme</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {THEMES.map((theme) => (
                                <SelectItem
                                  key={theme.value}
                                  value={theme.value}
                                >
                                  {theme.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Units Management</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <FormItem>
                      <FormLabel className="text-base font-medium">
                        Purchase Units
                      </FormLabel>
                      <FormDescription>
                        Units used when purchasing ingredients
                      </FormDescription>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {appSettings.purchaseUnits.map(unit => (
                          <Badge
                            key={unit}
                            variant="secondary"
                            className="flex items-center gap-1"
                          >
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
                      <FormControl>
                        <div className="flex gap-2">
                          <Input
                            placeholder="Add new purchase unit"
                            value={newPurchaseUnit}
                            onChange={e => setNewPurchaseUnit(e.target.value)}
                            onKeyPress={e =>
                              e.key === "Enter" && addPurchaseUnit()
                            }
                          />
                          <Button onClick={addPurchaseUnit} size="sm">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </FormControl>
                    </FormItem>

                    <Separator />

                    <FormItem>
                      <FormLabel className="text-base font-medium">
                        Usage Units
                      </FormLabel>
                      <FormDescription>
                        Units used in recipes and calculations
                      </FormDescription>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {appSettings.usageUnits.map(unit => (
                          <Badge
                            key={unit}
                            variant="secondary"
                            className="flex items-center gap-1"
                          >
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
                      <FormControl>
                        <div className="flex gap-2">
                          <Input
                            placeholder="Add new usage unit"
                            value={newUsageUnit}
                            onChange={e => setNewUsageUnit(e.target.value)}
                            onKeyPress={e => e.key === "Enter" && addUsageUnit()}
                          />
                          <Button onClick={addUsageUnit} size="sm">
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </FormControl>
                    </FormItem>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </form>
      </Form>
    </MainLayout>
  )
}
