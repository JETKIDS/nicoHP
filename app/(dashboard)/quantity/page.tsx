'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { Button } from '@/components/ui/button'
import { ProductSelector } from '@/components/features/product-selector'
import { ConfirmationMessage } from '@/components/features/confirmation-message'

interface Product {
  id: string
  name: string
  description: string | null
  price: number
  unit: string
}

interface OrderItem {
  id: string
  quantity: number
  product: Product
}

interface CurrentOrder {
  id: string
  items: OrderItem[]
}

export default function QuantityPage() {
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  const [currentOrder, setCurrentOrder] = useState<CurrentOrder | null>(null)
  const [selectedQuantities, setSelectedQuantities] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      // 商品一覧と現在の注文を並行取得
      const [productsResponse, orderResponse] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/orders/current')
      ])

      const [productsData, orderData] = await Promise.all([
        productsResponse.json(),
        orderResponse.json()
      ])

      if (!productsResponse.ok) {
        throw new Error(productsData.error || '商品の取得に失敗しました')
      }

      if (!orderResponse.ok) {
        throw new Error(orderData.error || '注文情報の取得に失敗しました')
      }

      setProducts(productsData.data)
      setCurrentOrder(orderData.data)

      // 現在の数量を初期値として設定
      if (orderData.data && orderData.data.items) {
        const quantities: Record<string, number> = {}
        orderData.data.items.forEach((item: OrderItem) => {
          quantities[item.product.id] = item.quantity
        })
        setSelectedQuantities(quantities)
      }
    } catch (error) {
      console.error('Data fetch error:', error)
      setError(error instanceof Error ? error.message : 'エラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  const handleQuantityChange = (productId: string, quantity: number) => {
    setSelectedQuantities(prev => ({
      ...prev,
      [productId]: quantity
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    setError('')

    try {
      // 選択された商品のみを送信データに含める
      const items = Object.entries(selectedQuantities)
        .map(([productId, quantity]) => ({
          productId,
          quantity
        }))

      const response = await fetch('/api/orders/quantity', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ items })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '数量変更に失敗しました')
      }

      setSuccess(true)
      
      // 3秒後にダッシュボードにリダイレクト
      setTimeout(() => {
        router.push('/dashboard')
      }, 3000)
    } catch (error) {
      console.error('Quantity change error:', error)
      setError(error instanceof Error ? error.message : 'エラーが発生しました')
    } finally {
      setSaving(false)
    }
  }

  const getTotalAmount = () => {
    return Object.entries(selectedQuantities).reduce((total, [productId, quantity]) => {
      const product = products.find(p => p.id === productId)
      return total + (product ? product.price * quantity : 0)
    }, 0)
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY'
    }).format(price)
  }

  const hasChanges = () => {
    if (!currentOrder) return Object.values(selectedQuantities).some(q => q > 0)
    
    const currentQuantities: Record<string, number> = {}
    currentOrder.items.forEach(item => {
      currentQuantities[item.product.id] = item.quantity
    })

    return JSON.stringify(selectedQuantities) !== JSON.stringify(currentQuantities)
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link href="/dashboard">
          <Button variant="outline">← ダッシュボードに戻る</Button>
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">数量変更</h1>
      </div>

      {success && (
        <ConfirmationMessage
          type="success"
          title="数量変更リクエスト受付完了"
          message="数量変更リクエストを受け付けました。配達管理システムで処理され次第、変更が反映されます。3秒後にダッシュボードに戻ります。"
          onClose={() => setSuccess(false)}
        />
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md border border-gray-200">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">商品・数量選択</h2>
          
          <ProductSelector
            products={products}
            selectedQuantities={selectedQuantities}
            onQuantityChange={handleQuantityChange}
            mode="quantity"
            showFrequency={false}
          />

          {Object.keys(selectedQuantities).length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-medium text-gray-900">合計金額</span>
                <span className="text-xl font-bold text-blue-600">
                  {formatPrice(getTotalAmount())}
                </span>
              </div>

              <div className="flex space-x-3 justify-end">
                <Link href="/dashboard">
                  <Button variant="outline" disabled={saving}>
                    キャンセル
                  </Button>
                </Link>
                <Button
                  onClick={handleSave}
                  disabled={saving || !hasChanges()}
                >
                  {saving ? '保存中...' : '変更を保存'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 現在の設定表示 */}
      {currentOrder && currentOrder.items.length > 0 && (
        <div className="bg-gray-50 rounded-lg border border-gray-200">
          <div className="p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-3">現在の配達設定</h3>
            <div className="space-y-2">
              {currentOrder.items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between items-center py-2 px-3 bg-white rounded-md"
                >
                  <span className="font-medium text-gray-900">
                    {item.product.name}
                  </span>
                  <span className="text-gray-600">
                    {item.quantity} {item.product.unit}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}