"use client"

import type React from "react"
import { useEffect } from "react"
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { useSettings } from "@/contexts/settings-context"
import { useCategories } from "@/hooks/use-categories"
import { useToast } from "@/hooks/use-toast"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus, Calculator } from "lucide-react"

// ... (interfaces remain the same)
interface IngredientDialogProps {
  ingredient?: Ingredient
  onSave: (ingredient: Omit<Ingredient, "id">) => Promise<void>
  trigger?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

const formSchema = z.object({
  name: z.string().min(2, "Ingredient name must be at least 2 characters"),
  category_id: z.string().min(1, "Please select a category"),
  purchase_price: z
    .number()
    .min(0.01, "Purchase price must be greater than 0")
    .max(999999, "Purchase price is too high"),
  net_weight: z
    .number()
    .min(0.01, "Net weight must be greater than 0")
    .max(999999, "Net weight is too high"),
  purchase_unit: z.string().min(1, "Please select a purchase unit"),
  usage_unit: z.string().min(1, "Please select a usage unit"),
})

export function IngredientDialog({
  ingredient,
  onSave,
  trigger,
  open,
  onOpenChange,
}: IngredientDialogProps) {
  const { appSettings, formatCurrency } = useSettings()
  const { ingredientCategories } = useCategories()
  const { toast } = useToast()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: ingredient?.name || "",
      category_id: ingredient?.category_id || "",
      purchase_price: ingredient?.purchase_price || 0,
      net_weight: ingredient?.net_weight || 0,
      purchase_unit: ingredient?.purchase_unit || "",
      usage_unit: ingredient?.usage_unit || "",
    },
  })

  const {
    formState: { isSubmitting },
  } = form

  const purchasePrice = form.watch("purchase_price")
  const netWeight = form.watch("net_weight")
  const usageUnit = form.watch("usage_unit")
  const unitPrice = netWeight > 0 ? purchasePrice / netWeight : 0

  useEffect(() => {
    form.reset({
      name: ingredient?.name || "",
      category_id: ingredient?.category_id || "",
      purchase_price: ingredient?.purchase_price || 0,
      net_weight: ingredient?.net_weight || 0,
      purchase_unit: ingredient?.purchase_unit || "",
      usage_unit: ingredient?.usage_unit || "",
    })
  }, [ingredient, form])

  const handleSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await onSave(values)
      toast({
        title: "Success!",
        description: `${
          ingredient ? "Updated" : "Added"
        } ingredient "${values.name}" successfully.`,
      })
      onOpenChange?.(false)
      form.reset()
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to save ingredient. Please try again.",
      })
    }
  }

  const defaultTrigger = (
    <Button>
      <Plus className="h-4 w-4 mr-2" />
      Add New Ingredient
    </Button>
  )

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerTrigger asChild>{trigger || defaultTrigger}</DrawerTrigger>
      <DrawerContent className="sm:max-w-md mx-auto">
        <DrawerHeader>
          <DrawerTitle>
            {ingredient ? "Edit Ingredient" : "Add New Ingredient"}
          </DrawerTitle>
        </DrawerHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4 px-4"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ingredient Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Coffee Beans" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="category_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ingredientCategories.map(category => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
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
                name="purchase_price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Purchase Price / unit ({appSettings.currency}) *
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        {...field}
                        onChange={e =>
                          field.onChange(Number.parseFloat(e.target.value) || 0)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="purchase_unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Purchase Unit *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="e.g., Kg, Liter, Sak" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {appSettings.purchaseUnits.map(unit => (
                          <SelectItem key={unit} value={unit}>
                            {unit}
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
                name="net_weight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Net Weight / Volume *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="e.g., 1000"
                        {...field}
                        onChange={e =>
                          field.onChange(Number.parseFloat(e.target.value) || 0)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="usage_unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Usage Unit *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="e.g., Gram, Ml" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {appSettings.usageUnits.map(unit => (
                          <SelectItem key={unit} value={unit}>
                            {unit}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="p-3 mt-2 bg-muted/50 rounded-lg border">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                  <Calculator className="h-4 w-4" />
                  <span>Price per Usage Unit</span>
                </div>
                <div className="text-lg font-semibold text-primary">
                  {formatCurrency(unitPrice)}
                  {usageUnit && (
                    <span className="text-sm text-muted-foreground">
                      {" "}
                      / {usageUnit}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <DrawerFooter className="px-0">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save"}
              </Button>
              <DrawerClose asChild>
                <Button type="button" variant="outline" disabled={isSubmitting}>
                  Cancel
                </Button>
              </DrawerClose>
            </DrawerFooter>
          </form>
        </Form>
      </DrawerContent>
    </Drawer>
  )
}
