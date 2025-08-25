'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { Button } from '@/components/ui/button'

interface OrderItem {
  id: string
  quantity: number
  product: {
    id: string
    name: string
    description: string | null
    price: number
    unit: string
  }
}

interface CurrentOrder {
  id: string
  deliveryFrequency: string
  items: OrderItem[]
  totalAmount: number
}

export default function DashboardPage() {
  const [currentOrder, setCurrentOrder] = useState<CurrentOrder | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [lineLinked, setLineLinked] = useState(false)

  useEffect(() => {
    fetchCurrentOrder()
    checkLineLink()
  }, [])

  const checkLineLink = async () => {
    try {
      const response = await fetch('/api/user/profile')
      if (response.ok) {
        const data = await response.json()
        setLineLinked(!!data.data.lineUserId)
      }
    } catch (error) {
      console.error('Failed to check LINE link status:', error)
    }
  }

  const fetchCurrentOrder = async () => {
    try {
      const response = await fetch('/api/orders/current')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '配達設定の取得に失敗しました')
      }

      setCurrentOrder(data.data)
    } catch (error) {
      console.error('Current order fetch error:', error)
      setError(error instanceof Error ? error.message : 'エラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short'
    })
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY'
    }).format(price)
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
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">ダッシュボード</h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {/* 現在の配達設定 */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">現在の配達設定</h2>
          
          {!currentOrder ? (
            <div className="text-center py-8">
              <div className="text-gray-400 text-6xl mb-4">📦</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                配達設定がありません
              </h3>
              <p className="text-gray-500 mb-4">
                まずは商品を選択して配達設定を行ってください。
              </p>
              <Link href="/dashboard/quantity">
                <Button>配達設定を開始</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium text-gray-500">配達頻度</span>
                  <p className="text-lg text-gray-900">{currentOrder.deliveryFrequency}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-500">設定状況</span>
                  <p className="text-lg text-green-600 font-medium">設定済み</p>
                  <p className="text-xs text-gray-500">実際の配達スケジュールは配達管理システムで管理されます</p>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">配達商品</h3>
                <div className="space-y-2">
                  {currentOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between items-center py-2 px-3 bg-gray-50 rounded-md"
                    >
                      <div>
                        <span className="font-medium text-gray-900">
                          {item.product.name}
                        </span>
                        {item.product.description && (
                          <span className="text-sm text-gray-500 ml-2">
                            {item.product.description}
                          </span>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="font-medium text-gray-900">
                          {item.quantity} {item.product.unit}
                        </div>
                        <div className="text-sm text-gray-500">
                          {formatPrice(item.product.price)} × {item.quantity}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-medium text-gray-900">合計金額</span>
                    <span className="text-xl font-bold text-blue-600">
                      {formatPrice(currentOrder.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex space-x-3">
                <Link href="/dashboard/quantity">
                  <Button variant="outline">数量を変更</Button>
                </Link>
                <Link href="/dashboard/holidays">
                  <Button variant="outline">お休み手続き</Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* クイックアクション */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/dashboard/surveys">
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <div className="text-blue-600 text-3xl mb-2">📝</div>
            <h3 className="font-semibold text-gray-900 mb-1">アンケート</h3>
            <p className="text-sm text-gray-500">ご意見をお聞かせください</p>
          </div>
        </Link>

        <Link href="/dashboard/campaigns">
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <div className="text-green-600 text-3xl mb-2">🎉</div>
            <h3 className="font-semibold text-gray-900 mb-1">キャンペーン</h3>
            <p className="text-sm text-gray-500">お得な情報をチェック</p>
          </div>
        </Link>

        <Link href="/dashboard/quantity">
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <div className="text-orange-600 text-3xl mb-2">📦</div>
            <h3 className="font-semibold text-gray-900 mb-1">数量変更</h3>
            <p className="text-sm text-gray-500">配達数量を調整</p>
          </div>
        </Link>

        <Link href="/dashboard/holidays">
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <div className="text-purple-600 text-3xl mb-2">🏖️</div>
            <h3 className="font-semibold text-gray-900 mb-1">お休み手続き</h3>
            <p className="text-sm text-gray-500">配達を一時停止</p>
          </div>
        </Link>
      </div>
    </div>
  )
}