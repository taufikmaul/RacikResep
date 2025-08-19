"use client"

import { useRouter } from "next/navigation"
import { MainLayout } from "@/components/main-layout"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { RecipeForm } from "@/components/recipe-form"

export default function CreateRecipePage() {
	const router = useRouter()

	return (
		<MainLayout>
			<div className="space-y-6">
				<div className="flex items-center gap-4">
					<Link href="/recipes">
						<Button variant="outline" size="sm">
							<ArrowLeft className="h-4 w-4 mr-2" />
							Back to Recipes
						</Button>
					</Link>
					<div>
						<h1 className="text-3xl font-bold">Create New Recipe</h1>
						<p className="text-muted-foreground mt-1">Build your recipe and calculate its cost of goods sold</p>
					</div>
				</div>

				<RecipeForm mode="create" onDone={() => router.push("/recipes")} />
			</div>
		</MainLayout>
	)
}
