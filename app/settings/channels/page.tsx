"use client"

import { useState, useEffect } from "react"
import { MainLayout } from "@/components/main-layout"
import { DataTable } from "@/components/data-table"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Plus, Pencil, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useSalesChannels, SalesChannel } from "@/hooks/use-sales-channels"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

const formSchema = z.object({
  name: z.string().min(2, "Channel name must be at least 2 characters."),
  platform_fee_percentage: z.coerce
    .number()
    .min(0, "Fee must be 0 or greater.")
    .max(100, "Fee cannot exceed 100%.")
})

export default function SalesChannelsPage() {
  const { channels, loading, addChannel, updateChannel, deleteChannel } = useSalesChannels()
  const { toast } = useToast()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedChannel, setSelectedChannel] = useState<SalesChannel | null>(null)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      platform_fee_percentage: 0,
    },
  })

  useEffect(() => {
    if (selectedChannel) {
      form.reset({
        name: selectedChannel.name,
        platform_fee_percentage: selectedChannel.platform_fee_percentage,
      })
    } else {
      form.reset({
        name: "",
        platform_fee_percentage: 0,
      })
    }
  }, [selectedChannel, form])

  const handleSave = async (values: z.infer<typeof formSchema>) => {
    try {
      if (selectedChannel) {
        await updateChannel(selectedChannel.id, values)
        toast({ title: "Success", description: "Sales channel updated." })
      } else {
        await addChannel(values)
        toast({ title: "Success", description: "Sales channel created." })
      }
      setDialogOpen(false)
      setSelectedChannel(null)
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Failed to save channel." })
    }
  }

  const columns = [
    { key: "name", label: "Channel Name" },
    { key: "platform_fee_percentage", label: "Platform Fee (%)" },
    {
      key: "actions",
      label: "Actions",
      render: (_: any, item: SalesChannel) => (
        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSelectedChannel(item)
              setDialogOpen(true)
            }}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-destructive hover:text-destructive"
            onClick={async () => {
              if (confirm("Are you sure you want to delete this channel?")) {
                try {
                  await deleteChannel(item.id)
                  toast({ title: "Success", description: "Sales channel deleted." })
                } catch (error) {
                  toast({ variant: "destructive", title: "Error", description: "Failed to delete channel." })
                }
              }
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Sales Channels</h1>
            <p className="text-muted-foreground mt-1">
              Manage your sales channels and their platform fees.
            </p>
          </div>
          <Button onClick={() => {
            setSelectedChannel(null)
            setDialogOpen(true)
          }}>
            <Plus className="h-4 w-4 mr-2" />
            Add Channel
          </Button>
        </div>

        <DataTable data={channels} columns={columns} loading={loading} />

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedChannel ? "Edit" : "Add"} Sales Channel</DialogTitle>
              <DialogDescription>
                Fill in the details for your sales channel.
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSave)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Channel Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Dine-in" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="platform_fee_percentage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Platform Fee (%)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" placeholder="e.g., 20" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Saving..." : "Save"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  )
}
