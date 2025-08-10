export interface Product {
  id: string
  handle: string
  title: string
  description?: string
  description_html?: string
  available_for_sale: boolean
  price_range_min?: number
  price_range_max?: number
  featured_image_url?: string
  featured_image_alt?: string
  featured_image_width?: number
  featured_image_height?: number
  tags?: string[]
  seo_title?: string
  seo_description?: string
  created_at: string
  updated_at: string
}

export interface ProductVariant {
  id: string
  product_id: string
  title: string
  available_for_sale: boolean
  price: number
  currency_code: string
  selected_options: Array<{ name: string; value: string }>
  created_at: string
  updated_at: string
}

export interface ProductImage {
  id: string
  product_id: string
  variant_id?: string
  url: string
  alt_text?: string
  width?: number
  height?: number
  position: number
  created_at: string
}

export interface ProductFormData {
  handle: string
  title: string
  description?: string
  price: number
  available_for_sale: boolean
  tags: string[]
  seo_title?: string
  seo_description?: string
  featured_image_url?: string
  featured_image_alt?: string
  variants: VariantFormData[]
  images: ImageFormData[]
}

export interface VariantFormData {
  title: string
  price: number
  available_for_sale: boolean
  selected_options: Array<{ name: string; value: string }>
  images?: ImageFormData[]
}

export interface ImageFormData {
  url: string
  alt_text?: string
  width?: number
  height?: number
  position: number
  variant_indices?: string[]
} 