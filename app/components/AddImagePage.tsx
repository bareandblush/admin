'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Image as ImageIcon, Upload } from 'lucide-react'
import { getProducts, getVariantsByProductId, createImage } from '../../lib/database'
import { Product, ProductVariant } from '../../lib/types'

const imageSchema = z.object({
  product_id: z.string().min(1, 'Please select a product'),
  variant_id: z.string().optional(),
  url: z.string().min(1, 'Image URL is required'),
  alt_text: z.string().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  position: z.number().min(0, 'Position must be positive'),
})

type ImageFormData = z.infer<typeof imageSchema>

interface AddImagePageProps {
  onBack: () => void
}

export default function AddImagePage({ onBack }: AddImagePageProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [variants, setVariants] = useState<ProductVariant[]>([])
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [loadingVariants, setLoadingVariants] = useState(false)
  const [step, setStep] = useState<'product' | 'variant' | 'image'>('product')

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<ImageFormData>({
    resolver: zodResolver(imageSchema),
    defaultValues: {
      product_id: '',
      variant_id: '',
      url: '',
      alt_text: '',
      width: undefined,
      height: undefined,
      position: 0,
    },
  })

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    setLoadingProducts(true)
    const result = await getProducts()
    if (result.error) {
      setSubmitMessage({ type: 'error', message: `Failed to load products: ${result.error}` })
    } else {
      setProducts(result.products)
    }
    setLoadingProducts(false)
  }

  const selectProduct = async (product: Product) => {
    setSelectedProduct(product)
    setValue('product_id', product.id)
    setLoadingVariants(true)
    
    // Load variants for this product
    const variantResult = await getVariantsByProductId(product.id)
    if (variantResult.error) {
      setSubmitMessage({ type: 'error', message: `Failed to load variants: ${variantResult.error}` })
      setVariants([])
    } else {
      setVariants(variantResult.variants)
    }
    setLoadingVariants(false)
    setStep('variant')
    setSubmitMessage(null)
  }

  const selectVariant = (variant: ProductVariant | null) => {
    setSelectedVariant(variant)
    setValue('variant_id', variant?.id || '')
    setStep('image')
  }

  const skipVariantSelection = () => {
    setSelectedVariant(null)
    setValue('variant_id', '')
    setStep('image')
  }

  const goBackToStep = (targetStep: 'product' | 'variant' | 'image') => {
    setStep(targetStep)
    if (targetStep === 'product') {
      setSelectedProduct(null)
      setSelectedVariant(null)
      setVariants([])
      setValue('product_id', '')
      setValue('variant_id', '')
    } else if (targetStep === 'variant') {
      setSelectedVariant(null)
      setValue('variant_id', '')
    }
  }

  const onSubmit = async (data: ImageFormData) => {
    setIsSubmitting(true)
    setSubmitMessage(null)

    try {
      const result = await createImage({
        product_id: data.product_id,
        variant_id: data.variant_id || undefined,
        url: data.url,
        alt_text: data.alt_text,
        width: data.width,
        height: data.height,
        position: data.position,
      })
      
      if (result.success) {
        setSubmitMessage({ type: 'success', message: 'Image added successfully!' })
        reset()
        setStep('product')
        setSelectedProduct(null)
        setSelectedVariant(null)
        setVariants([])
      } else {
        setSubmitMessage({ type: 'error', message: result.error || 'Failed to add image' })
      }
    } catch (error) {
      setSubmitMessage({ 
        type: 'error', 
        message: error instanceof Error ? error.message : 'An unexpected error occurred' 
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow-lg rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center space-x-4">
              <button
                onClick={onBack}
                className="text-gray-500 hover:text-gray-700"
              >
                <ArrowLeft className="h-6 w-6" />
              </button>
              <div className="flex items-center space-x-2">
                <ImageIcon className="h-6 w-6 text-purple-600" />
                <h1 className="text-2xl font-bold text-gray-900">Add Product Image</h1>
              </div>
            </div>
          </div>

          {submitMessage && (
            <div className={`px-6 py-4 border-b ${submitMessage.type === 'success' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <p className={`text-sm ${submitMessage.type === 'success' ? 'text-green-700' : 'text-red-700'}`}>
                {submitMessage.message}
              </p>
            </div>
          )}

          {/* Step indicators */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center space-x-4">
              <div className={`flex items-center space-x-2 ${step === 'product' ? 'text-purple-600' : step === 'variant' || step === 'image' ? 'text-green-600' : 'text-gray-400'}`}>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${step === 'product' ? 'border-purple-600 bg-purple-600 text-white' : step === 'variant' || step === 'image' ? 'border-green-600 bg-green-600 text-white' : 'border-gray-300'}`}>
                  1
                </div>
                <span className="text-sm font-medium">Select Product</span>
              </div>
              <div className={`w-4 h-0.5 ${step === 'variant' || step === 'image' ? 'bg-green-600' : 'bg-gray-300'}`}></div>
              <div className={`flex items-center space-x-2 ${step === 'variant' ? 'text-purple-600' : step === 'image' ? 'text-green-600' : 'text-gray-400'}`}>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${step === 'variant' ? 'border-purple-600 bg-purple-600 text-white' : step === 'image' ? 'border-green-600 bg-green-600 text-white' : 'border-gray-300'}`}>
                  2
                </div>
                <span className="text-sm font-medium">Select Variant (Optional)</span>
              </div>
              <div className={`w-4 h-0.5 ${step === 'image' ? 'bg-green-600' : 'bg-gray-300'}`}></div>
              <div className={`flex items-center space-x-2 ${step === 'image' ? 'text-purple-600' : 'text-gray-400'}`}>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold ${step === 'image' ? 'border-purple-600 bg-purple-600 text-white' : 'border-gray-300'}`}>
                  3
                </div>
                <span className="text-sm font-medium">Add Image</span>
              </div>
            </div>
          </div>

          <div className="p-6">
            {step === 'product' && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-900">Select Product</h2>
                <p className="text-gray-600">Choose the product you want to add images to:</p>
                
                {loadingProducts ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">Loading products...</p>
                  </div>
                ) : products.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No products found. Please create a product first.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {products.map((product) => (
                      <button
                        key={product.id}
                        onClick={() => selectProduct(product)}
                        className="text-left border border-gray-200 rounded-lg p-4 hover:border-purple-500 hover:bg-purple-50 transition-colors"
                      >
                        <h3 className="font-medium text-gray-900 truncate">{product.title}</h3>
                        <p className="text-sm text-gray-500 truncate">{product.handle}</p>
                        <p className="text-sm text-purple-600 font-medium">
                          ${product.price_range_min} - ${product.price_range_max}
                        </p>
                        {product.featured_image_url && (
                          <img 
                            src={product.featured_image_url} 
                            alt={product.featured_image_alt || product.title}
                            className="mt-2 w-full h-24 object-cover rounded"
                          />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {step === 'variant' && selectedProduct && (
              <div className="space-y-4">
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-purple-900">Selected Product:</h3>
                      <p className="text-purple-700">{selectedProduct.title}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => goBackToStep('product')}
                      className="text-purple-600 hover:text-purple-800 text-sm"
                    >
                      Change Product
                    </button>
                  </div>
                </div>

                <h2 className="text-lg font-semibold text-gray-900">Select Variant (Optional)</h2>
                <p className="text-gray-600">Choose a specific variant for this image, or skip to add a general product image:</p>
                
                <div className="flex justify-end mb-4">
                  <button
                    type="button"
                    onClick={skipVariantSelection}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm"
                  >
                    Skip - Add General Product Image
                  </button>
                </div>

                {loadingVariants ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">Loading variants...</p>
                  </div>
                ) : variants.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500">No variants found for this product.</p>
                    <button
                      type="button"
                      onClick={skipVariantSelection}
                      className="mt-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md text-sm"
                    >
                      Continue with General Product Image
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {variants.map((variant) => (
                      <button
                        key={variant.id}
                        onClick={() => selectVariant(variant)}
                        className="text-left border border-gray-200 rounded-lg p-4 hover:border-purple-500 hover:bg-purple-50 transition-colors"
                      >
                        <h3 className="font-medium text-gray-900">{variant.title}</h3>
                        <p className="text-sm text-purple-600 font-medium">${variant.price}</p>
                        <p className="text-sm text-gray-500">
                          {variant.available_for_sale ? 'Available' : 'Not Available'}
                        </p>
                        {variant.selected_options && variant.selected_options.length > 0 && (
                          <div className="mt-2">
                            {variant.selected_options.map((option, index) => (
                              <span key={index} className="inline-block bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded mr-1 mb-1">
                                {option.name}: {option.value}
                              </span>
                            ))}
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {step === 'image' && selectedProduct && (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Selected Product and Variant Display */}
                <div className="space-y-4">
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-purple-900">Selected Product:</h3>
                        <p className="text-purple-700">{selectedProduct.title}</p>
                        {selectedVariant && (
                          <>
                            <h4 className="font-medium text-purple-900 mt-2">Selected Variant:</h4>
                            <p className="text-purple-700">{selectedVariant.title} - ${selectedVariant.price}</p>
                          </>
                        )}
                        {!selectedVariant && (
                          <p className="text-purple-600 text-sm mt-1">General product image (not variant-specific)</p>
                        )}
                      </div>
                      <div className="flex flex-col space-y-2">
                        <button
                          type="button"
                          onClick={() => goBackToStep('product')}
                          className="text-purple-600 hover:text-purple-800 text-sm text-right"
                        >
                          Change Product
                        </button>
                        <button
                          type="button"
                          onClick={() => goBackToStep('variant')}
                          className="text-purple-600 hover:text-purple-800 text-sm text-right"
                        >
                          Change Variant
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Image Form */}
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-gray-900">Image Details</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Image URL *
                      </label>
                      <input
                        {...register('url')}
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                        placeholder="https://example.com/image.jpg"
                      />
                      {errors.url && <p className="text-red-500 text-sm mt-1">{errors.url.message}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Alt Text
                      </label>
                      <input
                        {...register('alt_text')}
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                        placeholder="Image description"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Width (optional)
                      </label>
                      <input
                        {...register('width', { valueAsNumber: true })}
                        type="number"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                        placeholder="800"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Height (optional)
                      </label>
                      <input
                        {...register('height', { valueAsNumber: true })}
                        type="number"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                        placeholder="600"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Position *
                      </label>
                      <input
                        {...register('position', { valueAsNumber: true })}
                        type="number"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 text-black"
                        placeholder="0"
                      />
                      {errors.position && <p className="text-red-500 text-sm mt-1">{errors.position.message}</p>}
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end pt-6 border-t border-gray-200">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white px-6 py-3 rounded-md font-medium"
                  >
                    <Upload className="h-4 w-4" />
                    <span>{isSubmitting ? 'Adding Image...' : 'Add Image'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
} 