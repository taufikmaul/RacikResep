"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useToast } from "@/hooks/use-toast"
import { AlertCircle, Plus } from "lucide-react"

interface Category {
  id: string
  name: string
  description?: string
  type: "ingredient" | "recipe"
}

interface CategoryDialogProps {
  category?: Category
  type: "ingredient" | "recipe"
  onSave: (categoryData: Omit<Category, "id">) => Promise<void>
  trigger?: React.ReactNode
}

export function CategoryDialog({ category, type, onSave, trigger }: CategoryDialogProps) {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState({
    name: category?.name || "",
    description: category?.description || "",
    type,
  })
  const [errors, setErrors] = useState<{ name?: string; description?: string }>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const validateForm = () => {
    const newErrors: { name?: string; description?: string } = {}

    if (!formData.name.trim()) {
      newErrors.name = "Category name is required"
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Category name must be at least 2 characters"
    } else if (formData.name.trim().length > 50) {
      newErrors.name = "Category name must be less than 50 characters"
    }

    if (formData.description && formData.description.length > 200) {
      newErrors.description = "Description must be less than 200 characters"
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
      await onSave({
        name: formData.name.trim(),
        description: formData.description.trim(),
        type,
      })

      toast({
        title: "Success!",
        description: `${category ? "Updated" : "Created"} ${type} category "${formData.name.trim()}" successfully.`,
      })

      if (!category) {
        setFormData({ name: "", description: "", type })
      }
      setErrors({})
      setOpen(false)
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save category. Please try again.",
      })
      setErrors({ name: "Failed to save category. Please try again." })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen && !category) {
      setFormData({ name: "", description: "", type })
      setErrors({})
    }
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, name: e.target.value })
    if (errors.name) {
      setErrors({ ...errors, name: undefined })
    }
  }

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFormData({ ...formData, description: e.target.value })
    if (errors.description) {
      setErrors({ ...errors, description: undefined })
    }
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add New Category
          </Button>
        )}
      </DrawerTrigger>
      <DrawerContent className="sm:max-w-[425px] mx-auto">
        <form onSubmit={handleSubmit}>
          <DrawerHeader>
            <DrawerTitle>{category ? "Edit Category" : "Add New Category"}</DrawerTitle>
            <DrawerDescription>
              {category
                ? `Update the ${type} category information.`
                : `Create a new ${type} category to organize your items.`}
            </DrawerDescription>
          </DrawerHeader>
          <div className="grid gap-4 px-4">
            {errors.name && errors.name.includes("Failed") && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errors.name}</AlertDescription>
              </Alert>
            )}

            <div className="grid gap-2">
              <Label htmlFor="name" className={errors.name ? "text-destructive" : ""}>
                Category Name *
              </Label>
              <Input
                id="name"
                value={formData.name}
                onChange={handleNameChange}
                placeholder="Enter category name"
                className={errors.name ? "border-destructive focus-visible:ring-destructive" : ""}
                required
              />
              {errors.name && !errors.name.includes("Failed") && (
                <p className="text-sm text-destructive">{errors.name}</p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description" className={errors.description ? "text-destructive" : ""}>
                Description (Optional)
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={handleDescriptionChange}
                placeholder="Enter category description"
                className={errors.description ? "border-destructive focus-visible:ring-destructive" : ""}
                rows={3}
              />
              {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
            </div>
          </div>
          <DrawerFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : category ? "Update Category" : "Add Category"}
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
