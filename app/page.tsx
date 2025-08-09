'use client'

import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, Minus, Upload, Package, Image as ImageIcon, Wifi } from 'lucide-react'
import { createProduct, getProducts, testConnection } from '../lib/database'
import { ProductFormData, Product } from '../lib/types'

const optionSchema = z.object({
  name: z.string().min(1, 'Option name is required'),
  value: z.string().min(1, 'Option value is required'),
})

const variantSchema = z.object({
  title: z.string().min(1, 'Variant title is required'),
  price: z.number().min(0, 'Price must be positive'),
  available_for_sale: z.boolean(),
  selected_options: z.array(optionSchema),
})

const imageSchema = z.object({
  url: z.string().min(1, 'Image URL is required'),
  alt_text: z.string().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  position: z.number(),
})

const productSchema = z.object({
  handle: z.string().min(1, 'Handle is required').regex(/^[a-z0-9-]+$/, 'Handle must be lowercase letters, numbers, and dashes only'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  price: z.number().min(0, 'Price must be positive'),
  available_for_sale: z.boolean(),
  tags: z.array(z.string()),
  seo_title: z.string().optional(),
  seo_description: z.string().optional(),
  variants: z.array(variantSchema).min(1, 'At least one variant is required'),
  images: z.array(imageSchema).min(1, 'At least one image is required'),
})

export default function Dashboard() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [showProducts, setShowProducts] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      handle: '',
      title: '',
      description: '',
      price: 0,
      available_for_sale: true,
      tags: [],
      seo_title: '',
      seo_description: '',
      variants: [
        {
          title: 'Default Title',
          price: 0,
          available_for_sale: true,
          selected_options: [],
        },
      ],
      images: [
        {
          url: '',
          alt_text: '',
          position: 0,
        },
      ],
    },
  })

  const {
    fields: variantFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({
    control,
    name: 'variants',
  })

  const {
    fields: imageFields,
    append: appendImage,
    remove: removeImage,
  } = useFieldArray({
    control,
    name: 'images',
  })

  // Watch title to auto-generate handle
  const title = watch('title')
  const handleValue = watch('handle')

  // Auto-generate handle from title
  const generateHandle = () => {
    if (title && !handleValue) {
      const handle = title.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')
      return handle
    }
    return handleValue
  }

  const testDatabaseConnection = async () => {
    setSubmitMessage(null)
    const result = await testConnection()
    
    if (result.success) {
      setSubmitMessage({ type: 'success', message: result.message || 'Database connection successful!' })
    } else {
      setSubmitMessage({ type: 'error', message: result.error || 'Connection test failed' })
    }
  }

  const onSubmit = async (data: ProductFormData) => {
    setIsSubmitting(true)
    setSubmitMessage(null)

    try {
      const result = await createProduct(data)
      
      if (result.success) {
        setSubmitMessage({ type: 'success', message: 'Product created successfully!' })
        reset()
      } else {
        setSubmitMessage({ type: 'error', message: result.error || 'Failed to create product' })
      }
    } catch (error) {
      setSubmitMessage({ type: 'error', message: 'An unexpected error occurred' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const loadProducts = async () => {
    const result = await getProducts()
    if (result.error) {
      setSubmitMessage({ type: 'error', message: result.error })
    } else {
      setProducts(result.products)
      setShowProducts(true)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow-lg rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Package className="h-6 w-6 text-blue-600" />
                <h1 className="text-2xl font-bold text-gray-900">Product Admin Dashboard</h1>
              </div>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={testDatabaseConnection}
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center space-x-1"
                >
                  <Wifi className="h-4 w-4" />
                  <span>Test Connection</span>
                </button>
                <button
                  type="button"
                  onClick={loadProducts}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                >
                  View Products
                </button>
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

          {showProducts && (
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Existing Products</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-60 overflow-y-auto">
                {products.map((product) => (
                  <div key={product.id} className="border border-gray-200 rounded-lg p-3">
                    <h3 className="font-medium text-gray-900 truncate">{product.title}</h3>
                    <p className="text-sm text-gray-500 truncate">{product.handle}</p>
                    <p className="text-sm text-green-600 font-medium">
                      ${product.price_range_min} - ${product.price_range_max}
                    </p>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowProducts(false)}
                className="mt-4 text-sm text-gray-600 hover:text-gray-800"
              >
                Hide Products
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
            {/* Basic Product Information */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">Basic Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product Title *
                  </label>
                  <input
                    {...register('title')}
                    type="text"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                    placeholder="Enter product title"
                  />
                  {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Handle *
                  </label>
                  <input
                    {...register('handle')}
                    type="text"
                    value={generateHandle()}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                    placeholder="product-handle"
                  />
                  {errors.handle && <p className="text-red-500 text-sm mt-1">{errors.handle.message}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  {...register('description')}
                  rows={3}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                  placeholder="Product description"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Base Price *
                  </label>
                  <input
                    {...register('price', { valueAsNumber: true })}
                    type="number"
                    step="0.01"
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                    placeholder="0.00"
                  />
                  {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price.message}</p>}
                </div>

                <div className="flex items-center">
                  <input
                    {...register('available_for_sale')}
                    type="checkbox"
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-700">
                    Available for sale
                  </label>
                </div>
              </div>
            </div>

            {/* Product Images */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Product Images</h2>
                <button
                  type="button"
                  onClick={() => appendImage({ url: '', alt_text: '', position: imageFields.length })}
                  className="flex items-center space-x-1 text-blue-600 hover:text-blue-700"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Image</span>
                </button>
              </div>

              {imageFields.map((field, index) => (
                <div key={field.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <ImageIcon className="h-4 w-4 text-gray-500" />
                      <span className="text-sm font-medium text-gray-700">Image {index + 1}</span>
                    </div>
                    {imageFields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Image URL *
                      </label>
                                             <input
                         {...register(`images.${index}.url`)}
                         type="text"
                         className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                         placeholder="https://example.com/image.jpg or /local/path/image.jpg"
                       />
                      {errors.images?.[index]?.url && (
                        <p className="text-red-500 text-sm mt-1">{errors.images[index]?.url?.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Alt Text
                      </label>
                                             <input
                         {...register(`images.${index}.alt_text`)}
                         type="text"
                         className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                         placeholder="Image description"
                       />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Product Variants */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">Product Variants</h2>
                <button
                  type="button"
                  onClick={() => appendVariant({
                    title: '',
                    price: watch('price') || 0,
                    available_for_sale: true,
                    selected_options: [],
                  })}
                  className="flex items-center space-x-1 text-blue-600 hover:text-blue-700"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Variant</span>
                </button>
              </div>

              {variantFields.map((field, index) => (
                <VariantForm
                  key={field.id}
                  index={index}
                  register={register}
                  errors={errors}
                  onRemove={variantFields.length > 1 ? () => removeVariant(index) : undefined}
                />
              ))}
            </div>

            {/* SEO Information */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-gray-900">SEO Information (Optional)</h2>
              
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    SEO Title
                  </label>
                                     <input
                     {...register('seo_title')}
                     type="text"
                     className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                     placeholder="SEO optimized title"
                   />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    SEO Description
                  </label>
                                     <textarea
                     {...register('seo_description')}
                     rows={2}
                     className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
                     placeholder="SEO meta description"
                   />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-3 rounded-md font-medium"
              >
                <Upload className="h-4 w-4" />
                <span>{isSubmitting ? 'Creating Product...' : 'Create Product'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

function VariantForm({ 
  index, 
  register, 
  errors, 
  onRemove 
}: { 
  index: number
  register: any
  errors: any
  onRemove?: () => void 
}) {
  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-700">Variant {index + 1}</h3>
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-red-500 hover:text-red-700"
          >
            <Minus className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Variant Title *
          </label>
                     <input
             {...register(`variants.${index}.title`)}
             type="text"
             className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
             placeholder="e.g., Small, Red, etc."
           />
          {errors.variants?.[index]?.title && (
            <p className="text-red-500 text-sm mt-1">{errors.variants[index]?.title?.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Price *
          </label>
                     <input
             {...register(`variants.${index}.price`, { valueAsNumber: true })}
             type="number"
             step="0.01"
             className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
             placeholder="0.00"
           />
          {errors.variants?.[index]?.price && (
            <p className="text-red-500 text-sm mt-1">{errors.variants[index]?.price?.message}</p>
          )}
        </div>

        <div className="flex items-center">
          <input
            {...register(`variants.${index}.available_for_sale`)}
            type="checkbox"
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label className="ml-2 block text-sm text-gray-700">
            Available for sale
          </label>
        </div>
      </div>
    </div>
  )
}
