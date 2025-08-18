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


interface IngredientDialogProps {
  ingredient?: any
  onSave: (ingredient: any) => Promise<void>
  trigger?: React.ReactNode
}

export function IngredientDialog({ ingredient, onSave, trigger }: IngredientDialogProps) {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: ingredient?.name || "",
    category_id: ingredient?.category_id || "",
    purchase_price: ingredient?.purchase_price || 0,
    net_weight: ingredient?.net_weight || 0,
    purchase_unit: ingredient?.purchase_unit || "",
    usage_unit: ingredient?.usage_unit || "",
  })
  const [errors, setErrors] = useState<{
    name?: string
    category_id?: string
    purchase_price?: string
    net_weight?: string
    purchase_unit?: string
    usage_unit?: string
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

    if (!formData.category_id) {
      newErrors.category_id = "Please select a category"
    }

    if (formData.purchase_price <= 0) {
      newErrors.purchase_price = "Purchase price must be greater than 0"
    } else if (formData.purchase_price > 999999) {
      newErrors.purchase_price = "Purchase price is too high"
    }

    if (formData.net_weight <= 0) {
      newErrors.net_weight = "Net weight must be greater than 0"
    } else if (formData.net_weight > 999999) {
      newErrors.net_weight = "Net weight is too high"
    }

    if (!formData.purchase_unit) {
      newErrors.purchase_unit = "Please select a purchase unit"
    }

    if (!formData.usage_unit) {
      newErrors.usage_unit = "Please select a usage unit"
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
      setOpen(false)
      if (!ingredient) {
        setFormData({
          name: "",
          category_id: "",
          purchase_price: 0,
          net_weight: 0,
          purchase_unit: "",
          usage_unit: "",
        })
      }
      setErrors({})
    } catch (error) {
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

            <div className="space-y-2">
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

            <div className="space-y-2">
              <Label htmlFor="category" className={errors.category_id ? "text-destructive" : ""}>
                Category *
              </Label>
              <Select
                value={formData.category_id}
                onValueChange={(value) => {
                  setFormData({ ...formData, category_id: value })
                  clearFieldError("category_id")
                }}
              >
                <SelectTrigger className={errors.category_id ? "border-destructive focus-visible:ring-destructive" : ""}>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {ingredientCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category_id && <p className="text-sm text-destructive">{errors.category_id}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="purchase_price" className={errors.purchase_price ? "text-destructive" : ""}>
                Purchase Price ({appSettings.currency}) *
              </Label>
              <Input
                id="purchase_price"
                type="number"
                step="0.01"
                min="0"
                value={formData.purchase_price}
                onChange={(e) => {
                  setFormData({ ...formData, purchase_price: Number.parseFloat(e.target.value) || 0 })
                  clearFieldError("purchase_price")
                }}
                placeholder="0.00"
                className={errors.purchase_price ? "border-destructive focus-visible:ring-destructive" : ""}
                required
              />
              {errors.purchase_price && <p className="text-sm text-destructive">{errors.purchase_price}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="net_weight" className={errors.net_weight ? "text-destructive" : ""}>
                Net Weight/Volume *
              </Label>
              <Input
                id="net_weight"
                type="number"
                step="0.01"
                min="0"
                value={formData.net_weight}
                onChange={(e) => {
                  setFormData({ ...formData, net_weight: Number.parseFloat(e.target.value) || 0 })
                  clearFieldError("net_weight")
                }}
                placeholder="0.00"
                className={errors.net_weight ? "border-destructive focus-visible:ring-destructive" : ""}
                required
              />
              {errors.net_weight && <p className="text-sm text-destructive">{errors.net_weight}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="purchase_unit" className={errors.purchase_unit ? "text-destructive" : ""}>
                Purchase Unit *
              </Label>
              <Select
                value={formData.purchase_unit}
                onValueChange={(value) => {
                  setFormData({ ...formData, purchase_unit: value })
                  clearFieldError("purchase_unit")
                }}
              >
                <SelectTrigger
                  className={errors.purchase_unit ? "border-destructive focus-visible:ring-destructive" : ""}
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
              {errors.purchase_unit && <p className="text-sm text-destructive">{errors.purchase_unit}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="usage_unit" className={errors.usage_unit ? "text-destructive" : ""}>
                Usage Unit *
              </Label>
              <Select
                value={formData.usage_unit}
                onValueChange={(value) => {
                  setFormData({ ...formData, usage_unit: value })
                  clearFieldError("usage_unit")
                }}
              >
                <SelectTrigger className={errors.usage_unit ? "border-destructive focus-visible:ring-destructive" : ""}>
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
              {errors.usage_unit && <p className="text-sm text-destructive">{errors.usage_unit}</p>}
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
