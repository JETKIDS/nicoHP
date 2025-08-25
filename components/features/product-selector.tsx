'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface Product {
  id: string
  name: string
  description: string | null
  price: number
  unit: string
  isActive?: boolean
}

interface ProductSelection {
  productId: string
  quantity: number
  frequency: 'daily' | 'weekly' | 'biweekly'
}

interface ProductSelectorProps {
  products: Product[]
  selectedProducts?: ProductSelection[]
  selectedQuantities?: Record<string, number>
  onSelectionChange?: (selections: ProductSelection[]) => void
  onQuantityChange?: (productId: string, quantity: number) => void
  allowMultiple?: boolean
  showFrequency?: boolean
  mode?: 'application' | 'quantity'
  className?: string
}

export function ProductSelector({
  products,
  selectedProducts = [],
  selectedQuantities = {},
  onSelectionChange,
  onQuantityChange,
  allowMultiple = true,
  showFrequency = true,
  mode = 'application',
  className
}: ProductSelectorProps) {
  const [selections, setSelections] = useState<ProductSelection[]>(selectedProducts)

  const frequencyOptions = [
    { value: 'daily', label: '毎日' },
    { value: 'weekly', label: '週1回' },
    { value: 'biweekly', label: '2週間に1回' }
  ]

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY'
    }).format(price)
  }

  const handleQuantityChange = (productId: string, quantity: number) => {
    if (mode === 'quantity' && onQuantityChange) {
      onQuantityChange(productId, quantity)
    } else {
      updateSelection(productId, { quantity })
    }
  }

  const updateSelection = (productId: string, updates: Partial<ProductSelection>) => {
    const newSelections = [...selections]
    const existingIndex = newSelections.findIndex(s => s.productId === productId)

    if (existingIndex >= 0) {
      newSelections[existingIndex] = { ...newSelections[existingIndex], ...updates }
    } else {
      newSelections.push({
        productId,
        quantity: 1,
        frequency: 'weekly',
        ...updates
      })
    }

    setSelections(newSelections)
    onSelectionChange?.(newSelections)
  }

  const removeSelection = (productId: string) => {
    const newSelections = selections.filter(s => s.productId !== productId)
    setSelections(newSelections)
    onSelectionChange?.(newSelections)
  }

  const getSelection = (productId: string) => {
    return selections.find(s => s.productId === productId)
  }

  const addProduct = (productId: string) => {
    if (!allowMultiple) {
      setSelections([{ productId, quantity: 1, frequency: 'weekly' }])
      onSelectionChange?.([{ productId, quantity: 1, frequency: 'weekly' }])
    } else {
      updateSelection(productId, { quantity: 1, frequency: 'weekly' })
    }
  }

  const calculateTotal = () => {
    return selections.reduce((total, selection) => {
      const product = products.find(p => p.id === selection.productId)
      if (!product) return total
      
      let multiplier = 1
      if (selection.frequency === 'daily') multiplier = 30
      else if (selection.frequency === 'weekly') multiplier = 4
      else if (selection.frequency === 'biweekly') multiplier = 2
      
      return total + (product.price * selection.quantity * multiplier)
    }, 0)
  }

  if (mode === 'quantity') {
    return (
      <div className={cn('space-y-4', className)}>
        {products.filter(p => p.isActive !== false).map(product => {
          const quantity = selectedQuantities[product.id] || 0
          
          return (
            <div
              key={product.id}
              className="border rounded-lg p-4 flex items-center justify-between"
            >
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{product.name}</h4>
                {product.description && (
                  <p className="text-sm text-gray-600">{product.description}</p>
                )}
                <p className="text-sm text-blue-600 font-medium">
                  {formatPrice(product.price)} / {product.unit}
                </p>
              </div>
              
              <div className="flex items-center space-x-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuantityChange(product.id, Math.max(0, quantity - 1))}
                  disabled={quantity <= 0}
                >
                  -
                </Button>
                <span className="w-12 text-center font-medium">
                  {quantity}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuantityChange(product.id, quantity + 1)}
                >
                  +
                </Button>
                <span className="text-sm text-gray-500 w-12">
                  {product.unit}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Available Products */}
      <div>
        <h3 className="text-lg font-semibold mb-4">商品を選択</h3>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {products.filter(p => p.isActive !== false).map(product => {
            const isSelected = selections.some(s => s.productId === product.id)
            
            return (
              <div
                key={product.id}
                className={cn(
                  'border rounded-lg p-4 transition-colors',
                  {
                    'border-blue-500 bg-blue-50': isSelected,
                    'border-gray-200 hover:border-gray-300': !isSelected,
                  }
                )}
              >
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-medium">{product.name}</h4>
                  <span className="text-sm text-gray-600">
                    {formatPrice(product.price)}/{product.unit}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-3">{product.description}</p>
                
                {!isSelected ? (
                  <Button
                    size="sm"
                    onClick={() => addProduct(product.id)}
                    className="w-full"
                  >
                    選択
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => removeSelection(product.id)}
                    className="w-full"
                  >
                    選択解除
                  </Button>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Selected Products Configuration */}
      {selections.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">選択した商品の設定</h3>
          <div className="space-y-4">
            {selections.map(selection => {
              const product = products.find(p => p.id === selection.productId)
              if (!product) return null

              return (
                <div key={selection.productId} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-medium">{product.name}</h4>
                      <p className="text-sm text-gray-600">
                        ¥{product.price}/{product.unit}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeSelection(product.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      削除
                    </Button>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    {/* Quantity */}
                    <div>
                      <label htmlFor={`quantity-${product.id}`} className="block text-sm font-medium text-gray-700">数量</label>
                      <div className="flex items-center space-x-2 mt-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const newQuantity = Math.max(1, selection.quantity - 1)
                            updateSelection(product.id, { quantity: newQuantity })
                          }}
                          disabled={selection.quantity <= 1}
                        >
                          -
                        </Button>
                        <input
                          id={`quantity-${product.id}`}
                          type="number"
                          min="1"
                          value={selection.quantity}
                          onChange={(e) => {
                            const quantity = Math.max(1, parseInt(e.target.value) || 1)
                            updateSelection(product.id, { quantity })
                          }}
                          className="w-20 text-center border border-gray-300 rounded px-2 py-1"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            updateSelection(product.id, { quantity: selection.quantity + 1 })
                          }}
                        >
                          +
                        </Button>
                        <span className="text-sm text-gray-600">{product.unit}</span>
                      </div>
                    </div>

                    {/* Frequency */}
                    {showFrequency && (
                      <div>
                        <label htmlFor={`frequency-${product.id}`} className="block text-sm font-medium text-gray-700">配達頻度</label>
                        <select
                          id={`frequency-${product.id}`}
                          value={selection.frequency}
                          onChange={(e) => {
                            updateSelection(product.id, { 
                              frequency: e.target.value as 'daily' | 'weekly' | 'biweekly' 
                            })
                          }}
                          className="mt-1 w-full border border-gray-300 rounded px-3 py-2"
                        >
                          {frequencyOptions.map(option => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Total */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="font-medium">月額合計（概算）</span>
              <span className="text-lg font-bold text-blue-600">
                {formatPrice(calculateTotal())}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              ※ 実際の料金は配達日数により変動する場合があります
            </p>
          </div>
        </div>
      )}
    </div>
  )
}