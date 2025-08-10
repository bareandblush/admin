'use client'

import { useState, useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowLeft, Plus, Minus, Upload } from 'lucide-react'
import { getProducts, createVariant } from '../../lib/database'
import { Product } from '../../lib/types'

const optionSchema = z.object({
  name: z.string().min(1, 'Option name is required'),
  value: z.string().min(1, 'Option value is required'),
})

const variantSchema = z.object({
  product_id: z.string().min(1, 'Please select a product'),
  title: z.string().min(1, 'Variant title is required'),
  price: z.number().min(0, 'Price must be positive'),
  available_for_sale: z.boolean(),
  selected_options: z.array(optionSchema),
})

type VariantFormData = z.infer<typeof variantSchema>

interface AddVariantPageProps {
  onBack: () => void
}

export default function AddVariantPage({ onBack }: AddVariantPageProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [loadingProducts, setLoadingProducts] = useState(true)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<VariantFormData>({
    resolver: zodResolver(variantSchema),
    defaultValues: {
      product_id: '',
      title: '',
      price: 0,
      available_for_sale: true,
      selected_options: [],
    },
  })

  const {
    fields: optionFields,
    append: appendOption,
    remove: removeOption,
  } = useFieldArray({
    control,
    name: 'selected_options',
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

  const selectProduct = (product: Product) => {
    setSelectedProduct(product)
    setValue('product_id', product.id)
    setSubmitMessage(null)
  }

  const onSubmit = async (data: VariantFormData) => {
    setIsSubmitting(true)
    setSubmitMessage(null)

    try {
      const result = await createVariant(data)
      
      if (result.success) {
        setSubmitMessage({ type: 'success', message: 'Variant added successfully!' })
        reset()
        setSelectedProduct(null)
      } else {
        setSubmitMessage({ type: 'error', message: result.error || 'Failed to add variant' })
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
                <Plus className="h-6 w-6 text-green-600" />
                <h1 className="text-2xl font-bold text-gray-900">Add Product Variant</h1>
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

          <div className="p-6">
            {!selectedProduct ? (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-gray-900">Select Product</h2>
                <p className="text-gray-600">Choose the product you want to add variants to:</p>
                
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
                        className="text-left border border-gray-200 rounded-lg p-4 hover:border-green-500 hover:bg-green-50 transition-colors"
                      >
                        <h3 className="font-medium text-gray-900 truncate">{product.title}</h3>
                        <p className="text-sm text-gray-500 truncate">{product.handle}</p>
                        <p className="text-sm text-green-600 font-medium">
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
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Selected Product Display */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-green-900">Selected Product:</h3>
                      <p className="text-green-700">{selectedProduct.title}</p>
                      <p className="text-sm text-green-600">{selectedProduct.handle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProduct(null)
                        setValue('product_id', '')
                      }}
                      className="text-green-600 hover:text-green-800 text-sm"
                    >
                      Change Product
                    </button>
                  </div>
                </div>

                {/* Variant Form */}
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-gray-900">Variant Details</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Variant Title *
                      </label>
                      <input
                        {...register('title')}
                        type="text"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 text-black"
                        placeholder="e.g., Small, Red, etc."
                      />
                      {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Price *
                      </label>
                      <input
                        {...register('price', { valueAsNumber: true })}
                        type="number"
                        step="0.01"
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 text-black"
                        placeholder="0.00"
                      />
                      {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price.message}</p>}
                    </div>

                    <div className="flex items-center">
                      <input
                        {...register('available_for_sale')}
                        type="checkbox"
                        className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                      />
                      <label className="ml-2 block text-sm text-gray-700">
                        Available for sale
                      </label>
                    </div>
                  </div>
                </div>

                {/* Variant Options */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">Variant Options</h3>
                    <button
                      type="button"
                      onClick={() => appendOption({ name: '', value: '' })}
                      className="flex items-center space-x-1 text-green-600 hover:text-green-700 text-sm"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Option</span>
                    </button>
                  </div>

                  {optionFields.map((field, index) => (
                    <div key={field.id} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Option Name
                        </label>
                        <input
                          {...register(`selected_options.${index}.name`)}
                          type="text"
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 text-black"
                          placeholder="e.g., Size, Color"
                        />
                        {errors.selected_options?.[index]?.name && (
                          <p className="text-red-500 text-sm mt-1">{errors.selected_options[index]?.name?.message}</p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Option Value
                        </label>
                        <input
                          {...register(`selected_options.${index}.value`)}
                          type="text"
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500 text-black"
                          placeholder="e.g., Medium, Red"
                        />
                        {errors.selected_options?.[index]?.value && (
                          <p className="text-red-500 text-sm mt-1">{errors.selected_options[index]?.value?.message}</p>
                        )}
                      </div>
                      <div className="flex items-end">
                        <button
                          type="button"
                          onClick={() => removeOption(index)}
                          className="text-red-500 hover:text-red-700 p-2"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {optionFields.length === 0 && (
                    <p className="text-sm text-gray-500 italic">
                      No options added. Click "Add Option" to add variant attributes like Size, Color, etc.
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <div className="flex justify-end pt-6 border-t border-gray-200">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-md font-medium"
                  >
                    <Upload className="h-4 w-4" />
                    <span>{isSubmitting ? 'Adding Variant...' : 'Add Variant'}</span>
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