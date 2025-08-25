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

interface ProductSelection {
  productId: string
  quantity: number
  frequency: 'daily' | 'weekly' | 'biweekly'
}

export default function ApplyPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState(false)

  // Step 1: 商品選択
  const [selectedProducts, setSelectedProducts] = useState<ProductSelection[]>([])

  // Step 2: 個人情報
  const [personalInfo, setPersonalInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    deliveryFrequency: 'weekly'
  })

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '商品の取得に失敗しました')
      }

      setProducts(data.data)
    } catch (error) {
      console.error('Products fetch error:', error)
      setError(error instanceof Error ? error.message : 'エラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  const handleProductSelectionChange = (selections: ProductSelection[]) => {
    setSelectedProducts(selections)
  }

  const handlePersonalInfoChange = (field: string, value: string) => {
    setPersonalInfo(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleNextStep = () => {
    if (currentStep === 1 && selectedProducts.length === 0) {
      setError('最低1つの商品を選択してください')
      return
    }
    setError('')
    setCurrentStep(2)
  }

  const handlePrevStep = () => {
    setError('')
    setCurrentStep(1)
  }

  const handleSubmit = async () => {
    // バリデーション
    if (!personalInfo.name.trim()) {
      setError('名前を入力してください')
      return
    }
    if (!personalInfo.email.trim()) {
      setError('メールアドレスを入力してください')
      return
    }
    if (!personalInfo.phone.trim()) {
      setError('電話番号を入力してください')
      return
    }
    if (!personalInfo.address.trim()) {
      setError('住所を入力してください')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: personalInfo.name.trim(),
          email: personalInfo.email.trim(),
          phone: personalInfo.phone.trim(),
          address: personalInfo.address.trim(),
          deliveryFrequency: personalInfo.deliveryFrequency,
          products: selectedProducts.map(p => ({
            productId: p.productId,
            quantity: p.quantity
          }))
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '申し込みに失敗しました')
      }

      setSuccess(true)
    } catch (error) {
      console.error('Application submission error:', error)
      setError(error instanceof Error ? error.message : 'エラーが発生しました')
    } finally {
      setSubmitting(false)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY'
    }).format(price)
  }

  const calculateTotal = () => {
    return selectedProducts.reduce((total, selection) => {
      const product = products.find(p => p.id === selection.productId)
      if (!product) return total
      
      let multiplier = 1
      if (selection.frequency === 'daily') multiplier = 30
      else if (selection.frequency === 'weekly') multiplier = 4
      else if (selection.frequency === 'biweekly') multiplier = 2
      
      return total + (product.price * selection.quantity * multiplier)
    }, 0)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <LoadingSpinner />
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="max-w-md w-full mx-4">
          <ConfirmationMessage
            type="success"
            title="申し込み受付完了"
            message="新規申し込みを受け付けました。確認メールをお送りしましたのでご確認ください。管理者による審査後、承認・却下のご連絡をいたします。"
            onClose={() => router.push('/')}
          />
          <div className="text-center mt-6">
            <Link href="/">
              <Button>トップページに戻る</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">新規申し込み</h1>
          <p className="text-gray-600">牛乳配達サービスへのお申し込み</p>
        </div>

        {/* ステップインジケーター */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center ${currentStep >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'
              }`}>
                1
              </div>
              <span className="ml-2 font-medium">商品選択</span>
            </div>
            <div className="w-8 h-px bg-gray-300"></div>
            <div className={`flex items-center ${currentStep >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'
              }`}>
                2
              </div>
              <span className="ml-2 font-medium">個人情報入力</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-md border border-gray-200">
          <div className="p-6">
            {currentStep === 1 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">商品・配達頻度を選択</h2>
                
                <ProductSelector
                  products={products}
                  selectedProducts={selectedProducts}
                  onSelectionChange={handleProductSelectionChange}
                  mode="application"
                  showFrequency={true}
                />

                {selectedProducts.length > 0 && (
                  <div className="mt-6 flex justify-end">
                    <Button onClick={handleNextStep}>
                      次へ：個人情報入力
                    </Button>
                  </div>
                )}
              </div>
            )}

            {currentStep === 2 && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">個人情報入力</h2>
                
                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                      お名前 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="name"
                      value={personalInfo.name}
                      onChange={(e) => handlePersonalInfoChange('name', e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                      placeholder="山田太郎"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      メールアドレス <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      id="email"
                      value={personalInfo.email}
                      onChange={(e) => handlePersonalInfoChange('email', e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                      placeholder="example@email.com"
                    />
                  </div>

                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                      電話番号 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      id="phone"
                      value={personalInfo.phone}
                      onChange={(e) => handlePersonalInfoChange('phone', e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                      placeholder="090-1234-5678"
                    />
                  </div>

                  <div>
                    <label htmlFor="deliveryFrequency" className="block text-sm font-medium text-gray-700 mb-2">
                      基本配達頻度
                    </label>
                    <select
                      id="deliveryFrequency"
                      value={personalInfo.deliveryFrequency}
                      onChange={(e) => handlePersonalInfoChange('deliveryFrequency', e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                    >
                      <option value="daily">毎日</option>
                      <option value="weekly">週1回</option>
                      <option value="biweekly">2週間に1回</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                      配達先住所 <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="address"
                      value={personalInfo.address}
                      onChange={(e) => handlePersonalInfoChange('address', e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                      rows={3}
                      placeholder="〒123-4567 東京都○○区○○町1-2-3 ○○マンション101号室"
                    />
                  </div>
                </div>

                {/* 申し込み内容確認 */}
                <div className="mt-8 p-4 bg-gray-50 rounded-md">
                  <h3 className="font-medium text-gray-900 mb-3">申し込み内容確認</h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">選択商品:</span>
                      <ul className="mt-1 ml-4">
                        {selectedProducts.map((selection) => {
                          const product = products.find(p => p.id === selection.productId)
                          return (
                            <li key={selection.productId}>
                              {product?.name} {selection.quantity}{product?.unit} 
                              ({selection.frequency === 'daily' ? '毎日' : 
                                selection.frequency === 'weekly' ? '週1回' : '2週間に1回'})
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                    <div>
                      <span className="font-medium">月額概算:</span> {formatPrice(calculateTotal())}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-between">
                  <Button variant="outline" onClick={handlePrevStep}>
                    戻る
                  </Button>
                  <Button 
                    onClick={handleSubmit}
                    disabled={submitting}
                  >
                    {submitting ? '申し込み中...' : '申し込む'}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}