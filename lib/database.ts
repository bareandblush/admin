import { supabase } from './supabase'
import { Product, ProductVariant, ProductImage, ProductFormData } from './types'

// Test function to check Supabase connection
export async function testConnection(): Promise<{ success: boolean; error?: string; message?: string }> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('count')
      .limit(1)

    if (error) {
      return { success: false, error: `Database connection failed: ${error.message}` }
    }

    return { success: true, message: 'Database connection successful' }
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? `Connection error: ${error.message}` : 'Unknown connection error' 
    }
  }
}

export async function createProduct(data: ProductFormData): Promise<{ success: boolean; error?: string; product?: Product }> {
  try {
    // First test the connection
    const connectionTest = await testConnection()
    if (!connectionTest.success) {
      return { success: false, error: connectionTest.error }
    }

    // Validate required data
    if (!data.handle || !data.title || !data.variants || data.variants.length === 0) {
      return { success: false, error: 'Missing required product data' }
    }

    // Calculate price range from variants
    const prices = data.variants.map(v => v.price)
    const price_range_min = Math.min(...prices)
    const price_range_max = Math.max(...prices)

    // Insert product
    const { data: product, error: productError } = await supabase
      .from('products')
      .insert({
        handle: data.handle,
        title: data.title,
        description: data.description,
        available_for_sale: data.available_for_sale,
        price_range_min,
        price_range_max,
        tags: data.tags,
        seo_title: data.seo_title,
        seo_description: data.seo_description,
        featured_image_url: data.featured_image_url || data.images[0]?.url,
        featured_image_alt: data.featured_image_alt || data.images[0]?.alt_text,
        featured_image_width: data.images[0]?.width,
        featured_image_height: data.images[0]?.height,
      })
      .select()
      .single()

    if (productError) {
      return { success: false, error: `Product creation failed: ${productError.message}` }
    }

    // // Insert variants
    // const variantPromises = data.variants.map(variant =>
    //   supabase
    //     .from('product_variants')
    //     .insert({
    //       product_id: product.id,
    //       title: variant.title,
    //       available_for_sale: variant.available_for_sale,
    //       price: variant.price,
    //       currency_code: 'USD',
    //       selected_options: variant.selected_options,
    //     })
    //     .select()
    //     .single()
    // )

    // const variantResults = await Promise.all(variantPromises)
    
    // // Check for variant errors
    // const variantErrors = variantResults.filter(result => result.error)
    // if (variantErrors.length > 0) {
    //   return { success: false, error: `Variant creation failed: ${variantErrors[0].error?.message || 'Unknown variant error'}` }
    // }

    // const variants = variantResults.map(result => result.data).filter(Boolean)

    // // Insert images
    // const imageInserts: any[] = []
    
    // // Process all images and their variant assignments
    // data.images.forEach((image, index) => {
    //   if (!image.variant_indices || image.variant_indices.length === 0) {
    //     // General product image (no specific variants)
    //     imageInserts.push({
    //       product_id: product.id,
    //       url: image.url,
    //       alt_text: image.alt_text,
    //       width: image.width,
    //       height: image.height,
    //       position: index,
    //     })
    //   } else {
    //     // Image assigned to specific variants
    //     image.variant_indices.forEach(variantIndexStr => {
    //       const variantIndex = parseInt(variantIndexStr, 10)
    //       const variantData = variants[variantIndex]
    //       if (variantData) {
    //         imageInserts.push({
    //           product_id: product.id,
    //           variant_id: variantData.id,
    //           url: image.url,
    //           alt_text: image.alt_text,
    //           width: image.width,
    //           height: image.height,
    //           position: index,
    //         })
    //       }
    //     })
    //   }
    // })

    // if (imageInserts.length > 0) {
    //   const { error: imageError } = await supabase
    //     .from('product_images')
    //     .insert(imageInserts)
      
    //   if (imageError) {
    //     return { success: false, error: `Image creation failed: ${imageError.message}` }
    //   }
    // }

    return { success: true, product }
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? `Unexpected error: ${error.message}` : 'Unknown error occurred' 
    }
  }
}

export async function getProducts(): Promise<{ products: Product[]; error?: string }> {
  try {
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    return { products: products || [] }
  } catch (error) {
    return { products: [], error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function getProductWithDetails(id: string): Promise<{ product?: Product & { variants: ProductVariant[]; images: ProductImage[] }; error?: string }> {
  try {
    const { data: product, error: productError } = await supabase
      .from('products')
      .select(`
        *,
        product_variants(*),
        product_images(*)
      `)
      .eq('id', id)
      .single()

    if (productError) throw productError

    return { product: product as any }
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

export async function createVariant(data: {
  product_id: string;
  title: string;
  price: number;
  available_for_sale: boolean;
  selected_options: Array<{ name: string; value: string }>;
}): Promise<{ success: boolean; error?: string; variant?: ProductVariant }> {
  try {
    const { data: variant, error } = await supabase
      .from('product_variants')
      .insert({
        product_id: data.product_id,
        title: data.title,
        available_for_sale: data.available_for_sale,
        price: data.price,
        currency_code: 'USD',
        selected_options: data.selected_options,
      })
      .select()
      .single()

    if (error) {
      return { success: false, error: `Variant creation failed: ${error.message}` }
    }

    return { success: true, variant }
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? `Unexpected error: ${error.message}` : 'Unknown error occurred' 
    }
  }
}

export async function createImage(data: {
  product_id: string;
  variant_id?: string;
  url: string;
  alt_text?: string;
  width?: number;
  height?: number;
  position: number;
}): Promise<{ success: boolean; error?: string; image?: ProductImage }> {
  try {
    const { data: image, error } = await supabase
      .from('product_images')
      .insert({
        product_id: data.product_id,
        variant_id: data.variant_id,
        url: data.url,
        alt_text: data.alt_text,
        width: data.width,
        height: data.height,
        position: data.position,
      })
      .select()
      .single()

    if (error) {
      return { success: false, error: `Image creation failed: ${error.message}` }
    }

    return { success: true, image }
  } catch (error) {
    return { 
      success: false, 
      error: error instanceof Error ? `Unexpected error: ${error.message}` : 'Unknown error occurred' 
    }
  }
}

export async function getVariantsByProductId(productId: string): Promise<{ variants: ProductVariant[]; error?: string }> {
  try {
    const { data: variants, error } = await supabase
      .from('product_variants')
      .select('*')
      .eq('product_id', productId)
      .order('created_at', { ascending: true })

    if (error) throw error

    return { variants: variants || [] }
  } catch (error) {
    return { variants: [], error: error instanceof Error ? error.message : 'Unknown error' }
  }
} 