import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// Database types
export interface Database {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          type: 'ingredient' | 'recipe'
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          type: 'ingredient' | 'recipe'
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          type?: 'ingredient' | 'recipe'
          created_at?: string
        }
      }
      ingredients: {
        Row: {
          id: string
          user_id: string
          name: string
          category_id: string | null
          purchase_price: number
          net_weight: number
          purchase_unit: string
          usage_unit: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          category_id?: string | null
          purchase_price: number
          net_weight: number
          purchase_unit: string
          usage_unit: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          category_id?: string | null
          purchase_price?: number
          net_weight?: number
          purchase_unit?: string
          usage_unit?: string
          created_at?: string
        }
      }
      recipes: {
        Row: {
          id: string
          user_id: string
          name: string
          category_id: string | null
          total_yield: number
          yield_unit: string
          total_cogs: number
          labor_cost: any
          operational_cost: any
          packaging_cost: any
          can_be_used_as_ingredient: boolean
          ingredients: any
          sub_recipe_ingredients: any
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          category_id?: string | null
          total_yield: number
          yield_unit: string
          total_cogs: number
          labor_cost?: any
          operational_cost?: any
          packaging_cost?: any
          can_be_used_as_ingredient?: boolean
          ingredients?: any
          sub_recipe_ingredients?: any
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          category_id?: string | null
          total_yield?: number
          yield_unit?: string
          total_cogs?: number
          labor_cost?: any
          operational_cost?: any
          packaging_cost?: any
          can_be_used_as_ingredient?: boolean
          ingredients?: any
          sub_recipe_ingredients?: any
          created_at?: string
        }
      }
    }
  }
}

export type Category = Database['public']['Tables']['categories']['Row']
export type Ingredient = Database['public']['Tables']['ingredients']['Row']
export type Recipe = Database['public']['Tables']['recipes']['Row']