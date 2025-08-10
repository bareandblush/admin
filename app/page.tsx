'use client'

import { useState } from 'react'
import { Package, Plus, Image as ImageIcon, Wifi } from 'lucide-react'
import { testConnection } from '../lib/database'
import AddProductPage from './components/AddProductPage'
import AddVariantPage from './components/AddVariantPage' 
import AddImagePage from './components/AddImagePage'

type CurrentView = 'main' | 'add-product' | 'add-variant' | 'add-image'

export default function AdminDashboard() {
  const [currentView, setCurrentView] = useState<CurrentView>('main')
  const [submitMessage, setSubmitMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const testDatabaseConnection = async () => {
    setSubmitMessage(null)
    const result = await testConnection()
    
    if (result.success) {
      setSubmitMessage({ type: 'success', message: result.message || 'Database connection successful!' })
    } else {
      setSubmitMessage({ type: 'error', message: result.error || 'Connection test failed' })
    }
  }

  const goBack = () => {
    setCurrentView('main')
    setSubmitMessage(null)
  }

  if (currentView === 'add-product') {
    return <AddProductPage onBack={goBack} />
  }

  if (currentView === 'add-variant') {
    return <AddVariantPage onBack={goBack} />
  }

  if (currentView === 'add-image') {
    return <AddImagePage onBack={goBack} />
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
              <button
                type="button"
                onClick={testDatabaseConnection}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center space-x-1"
              >
                <Wifi className="h-4 w-4" />
                <span>Test Connection</span>
              </button>
            </div>
          </div>

          {submitMessage && (
            <div className={`px-6 py-4 border-b ${submitMessage.type === 'success' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <p className={`text-sm ${submitMessage.type === 'success' ? 'text-green-700' : 'text-red-700'}`}>
                {submitMessage.message}
              </p>
            </div>
          )}

          <div className="p-8">
            <div className="text-center mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Choose an Action</h2>
              <p className="text-gray-600">Select what you would like to add to your store</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Add Product Button */}
              <button
                onClick={() => setCurrentView('add-product')}
                className="bg-blue-600 hover:bg-blue-700 text-white p-6 rounded-lg shadow-lg transition-all duration-200 hover:shadow-xl flex flex-col items-center space-y-3"
              >
                <Package className="h-12 w-12" />
                <div className="text-center">
                  <h3 className="font-semibold text-lg">Add Product</h3>
                  <p className="text-blue-100 text-sm">Create a new product with details</p>
                </div>
              </button>

              {/* Add Product Variants Button */}
              <button
                onClick={() => setCurrentView('add-variant')}
                className="bg-green-600 hover:bg-green-700 text-white p-6 rounded-lg shadow-lg transition-all duration-200 hover:shadow-xl flex flex-col items-center space-y-3"
              >
                <Plus className="h-12 w-12" />
                <div className="text-center">
                  <h3 className="font-semibold text-lg">Add Product Variants</h3>
                  <p className="text-green-100 text-sm">Add variants to existing products</p>
                </div>
              </button>

              {/* Add Product Images Button */}
              <button
                onClick={() => setCurrentView('add-image')}
                className="bg-purple-600 hover:bg-purple-700 text-white p-6 rounded-lg shadow-lg transition-all duration-200 hover:shadow-xl flex flex-col items-center space-y-3"
              >
                <ImageIcon className="h-12 w-12" />
                <div className="text-center">
                  <h3 className="font-semibold text-lg">Add Product Images</h3>
                  <p className="text-purple-100 text-sm">Add images to products and variants</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
