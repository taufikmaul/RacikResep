"use client"

import type React from "react"

import { useState } from "react"
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger, DrawerFooter } from "@/components/ui/drawer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useSettings } from "@/contexts/settings-context"
import { useCategories } from "@/hooks/use-categories"
import { useToast } from "@/hooks/use-toast"
import { AlertCircle, Plus } from "lucide-react"

interface Ingredient {
  id: string
  name: string
  category: string
  purchasePrice: number
  netWeight: number
  purchaseUnit: string
  usageUnit: string
}

interface IngredientDialogProps {
  ingredient?: Ingredient
  onSave: (ingredient: Omit<Ingredient, "id">) => Promise<void>
  trigger?: React.ReactNode
}

export function IngredientDialog({ ingredient, onSave, trigger }: IngredientDialogProps) {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: ingredient?.name || "",
    category: ingredient?.category || "",
    purchasePrice: ingredient?.purchasePrice || 0,
    netWeight: ingredient?.netWeight || 0,
    purchaseUnit: ingredient?.purchaseUnit || "",
    usageUnit: ingredient?.usageUnit || "",
  })
  const [errors, setErrors] = useState<{
    name?: string
    category?: string
    purchasePrice?: string
    netWeight?: string
    purchaseUnit?: string
    usageUnit?: string
    general?: string
  }>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { appSettings } = useSettings()
  const { ingredientCategories } = useCategories()
  const { toast } = useToast()

  const validateForm = () => {
    const newErrors: typeof errors = {}

    if (!formData.name.trim()) {
      newErrors.name = "Ingredient name is required"
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Ingredient name must be at least 2 characters"
    }

    if (!formData.category) {
      newErrors.category = "Please select a category"
    }

    if (formData.purchasePrice <= 0) {
      newErrors.purchasePrice = "Purchase price must be greater than 0"
    } else if (formData.purchasePrice > 999999) {
      newErrors.purchasePrice = "Purchase price is too high"
    }

    if (formData.netWeight <= 0) {
      newErrors.netWeight = "Net weight must be greater than 0"
    } else if (formData.netWeight > 999999) {
      newErrors.netWeight = "Net weight is too high"
    }

    if (!formData.purchaseUnit) {
      newErrors.purchaseUnit = "Please select a purchase unit"
    }

    if (!formData.usageUnit) {
      newErrors.usageUnit = "Please select a usage unit"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    if (!validateForm()) {
      setIsSubmitting(false)
      return
    }

    try {
      await onSave(formData)
      toast({
        title: "Success!",
        description: `${ingredient ? "Updated" : "Added"} ingredient "${formData.name}" successfully.`,
      })
      setOpen(false)
      if (!ingredient) {
        setFormData({
          name: "",
          category: "",
          purchasePrice: 0,
          netWeight: 0,
          purchaseUnit: "",
          usageUnit: "",
        })
      }
      setErrors({})
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save ingredient. Please try again.",
      })
      setErrors({ general: "Failed to save ingredient. Please try again." })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen && !ingredient) {
      setErrors({})
    }
  }

  const clearFieldError = (field: keyof typeof errors) => {
    if (errors[field]) {
      setErrors({ ...errors, [field]: undefined })
    }
  }

  const defaultTrigger = (
    <Button>
      <Plus className="h-4 w-4 mr-2" />
      Add New Ingredient
    </Button>
  )

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerTrigger asChild>{trigger || defaultTrigger}</DrawerTrigger>
      <DrawerContent className="sm:max-w-md mx-auto">
        <DrawerHeader>
          <DrawerTitle>{ingredient ? "Edit Ingredient" : "Add New Ingredient"}</DrawerTitle>
        </DrawerHeader>
        <form onSubmit={handleSubmit} className="px-4">
          <div className="space-y-4">
            {errors.general && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errors.general}</AlertDescription>
              </Alert>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-3">
                <Label htmlFor="name" className={errors.name ? "text-destructive" : ""}>
                  Ingredient Name *
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value })
                    clearFieldError("name")
                  }}
                  placeholder="e.g., Coffee Beans"
                  className={errors.name ? "border-destructive focus-visible:ring-destructive" : ""}
                  required
                />
                {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
              </div>
              <div className="flex flex-col gap-3">
                <Label htmlFor="category" className={errors.category ? "text-destructive" : ""}>
                  Category *
                </Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => {
                    setFormData({ ...formData, category: value })
                    clearFieldError("category")
                  }}
                >
                  <SelectTrigger className={errors.category ? "border-destructive focus-visible:ring-destructive" : ""}>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {ingredientCategories.map((category) => (
                      <SelectItem key={category.id} value={category.name}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.category && <p className="text-sm text-destructive">{errors.category}</p>}
              </div>
              <div className="flex flex-col gap-3">
                <Label htmlFor="purchasePrice" className={errors.purchasePrice ? "text-destructive" : ""}>
                  Purchase Price ({appSettings.currency}) *
                </Label>
                <Input
                  id="purchasePrice"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.purchasePrice}
                  onChange={(e) => {
                    setFormData({ ...formData, purchasePrice: Number.parseFloat(e.target.value) || 0 })
                    clearFieldError("purchasePrice")
                  }}
                  placeholder="0.00"
                  className={errors.purchasePrice ? "border-destructive focus-visible:ring-destructive" : ""}
                  required
                />
                {errors.purchasePrice && <p className="text-sm text-destructive">{errors.purchasePrice}</p>}
              </div>
              <div className="flex flex-col gap-3">
                <Label htmlFor="purchaseUnit" className={errors.purchaseUnit ? "text-destructive" : ""}>
                  Purchase Unit *
                </Label>
                <Select
                  value={formData.purchaseUnit}
                  onValueChange={(value) => {
                    setFormData({ ...formData, purchaseUnit: value })
                    clearFieldError("purchaseUnit")
                  }}
                >
                  <SelectTrigger
                    className={errors.purchaseUnit ? "border-destructive focus-visible:ring-destructive" : ""}
                  >
                    <SelectValue placeholder="Select purchase unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {appSettings.purchaseUnits.map((unit) => (
                      <SelectItem key={unit} value={unit}>
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.purchaseUnit && <p className="text-sm text-destructive">{errors.purchaseUnit}</p>}
              </div>
              <div className="flex flex-col gap-3">
                <Label htmlFor="netWeight" className={errors.netWeight ? "text-destructive" : ""}>
                  Net Weight/Volume *
                </Label>
                <Input
                  id="netWeight"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.netWeight}
                  onChange={(e) => {
                    setFormData({ ...formData, netWeight: Number.parseFloat(e.target.value) || 0 })
                    clearFieldError("netWeight")
                  }}
                  placeholder="0.00"
                  className={errors.netWeight ? "border-destructive focus-visible:ring-destructive" : ""}
                  required
                />
                {errors.netWeight && <p className="text-sm text-destructive">{errors.netWeight}</p>}
              </div>
              <div className="flex flex-col gap-3">
                <Label htmlFor="usageUnit" className={errors.usageUnit ? "text-destructive" : ""}>
                  Usage Unit *
                </Label>
                <Select
                  value={formData.usageUnit}
                  onValueChange={(value) => {
                    setFormData({ ...formData, usageUnit: value })
                    clearFieldError("usageUnit")
                  }}
                >
                  <SelectTrigger className={errors.usageUnit ? "border-destructive focus-visible:ring-destructive" : ""}>
                    <SelectValue placeholder="Select usage unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {appSettings.usageUnits.map((unit) => (
                      <SelectItem key={unit} value={unit}>
                        {unit}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.usageUnit && <p className="text-sm text-destructive">{errors.usageUnit}</p>}
              </div>  
            </div>
          </div>

          <DrawerFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save"}
            </Button>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isSubmitting}>
              Cancel
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  )
}
