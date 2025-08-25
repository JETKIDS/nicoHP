'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/features/calendar'
import { Modal } from '@/components/ui/modal'
import { ConfirmationMessage } from '@/components/features/confirmation-message'

interface Holiday {
  id: string
  startDate: string
  endDate: string
  reason: string | null
  status: 'scheduled' | 'active' | 'completed'
  createdAt: string
}

export default function HolidaysPage() {
  const router = useRouter()
  const [holidays, setHolidays] = useState<Holiday[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState(false)
  const [showNewHolidayModal, setShowNewHolidayModal] = useState(false)
  
  // 新規お休み設定用の状態
  const [selectedStartDate, setSelectedStartDate] = useState<Date | null>(null)
  const [selectedEndDate, setSelectedEndDate] = useState<Date | null>(null)
  const [reason, setReason] = useState('')

  useEffect(() => {
    fetchHolidays()
  }, [])

  const fetchHolidays = async () => {
    try {
      const response = await fetch('/api/orders/holidays')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'お休み履歴の取得に失敗しました')
      }

      setHolidays(data.data)
    } catch (error) {
      console.error('Holidays fetch error:', error)
      setError(error instanceof Error ? error.message : 'エラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateHoliday = async () => {
    if (!selectedStartDate || !selectedEndDate) {
      setError('開始日と終了日を選択してください')
      return
    }

    setSaving(true)
    setError('')

    try {
      const response = await fetch('/api/orders/holidays', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          startDate: selectedStartDate.toISOString(),
          endDate: selectedEndDate.toISOString(),
          reason: reason.trim() || undefined
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'お休み手続きに失敗しました')
      }

      setSuccess(true)
      setShowNewHolidayModal(false)
      setSelectedStartDate(null)
      setSelectedEndDate(null)
      setReason('')
      
      // お休み履歴を再取得
      await fetchHolidays()
    } catch (error) {
      console.error('Holiday creation error:', error)
      setError(error instanceof Error ? error.message : 'エラーが発生しました')
    } finally {
      setSaving(false)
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

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'scheduled':
        return { label: '予定', color: 'bg-blue-100 text-blue-800' }
      case 'active':
        return { label: '実施中', color: 'bg-orange-100 text-orange-800' }
      case 'completed':
        return { label: '完了', color: 'bg-gray-100 text-gray-800' }
      default:
        return { label: '不明', color: 'bg-gray-100 text-gray-800' }
    }
  }

  const calculateDays = (startDate: string, endDate: string) => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diffTime = end.getTime() - start.getTime()
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1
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
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard">
            <Button variant="outline">← ダッシュボードに戻る</Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">お休み手続き</h1>
        </div>
        <Button onClick={() => setShowNewHolidayModal(true)}>
          新しいお休みを設定
        </Button>
      </div>

      {success && (
        <ConfirmationMessage
          type="success"
          title="お休みリクエスト受付完了"
          message="お休みリクエストを受け付けました。配達管理システムで処理され次第、お休み期間が適用されます。確認メールをお送りしましたのでご確認ください。"
          onClose={() => setSuccess(false)}
        />
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {/* お休み履歴 */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200">
        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">お休み履歴</h2>
          
          {holidays.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-400 text-6xl mb-4">🏖️</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                お休み履歴がありません
              </h3>
              <p className="text-gray-500">
                お休みが必要な時は、上記のボタンから設定してください。
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {holidays.map((holiday) => {
                const statusInfo = getStatusLabel(holiday.status)
                
                return (
                  <div
                    key={holiday.id}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="font-medium text-gray-900">
                            {formatDate(holiday.startDate)} ～ {formatDate(holiday.endDate)}
                          </h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                            {statusInfo.label}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">
                          期間: {calculateDays(holiday.startDate, holiday.endDate)}日間
                        </p>
                      </div>
                    </div>
                    
                    {holiday.reason && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-md">
                        <p className="text-sm text-gray-700">
                          <span className="font-medium">理由:</span> {holiday.reason}
                        </p>
                      </div>
                    )}
                    
                    <div className="mt-3 text-xs text-gray-500">
                      設定日: {new Date(holiday.createdAt).toLocaleDateString('ja-JP')}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* 新規お休み設定モーダル */}
      <Modal
        isOpen={showNewHolidayModal}
        onClose={() => {
          setShowNewHolidayModal(false)
          setSelectedStartDate(null)
          setSelectedEndDate(null)
          setReason('')
          setError('')
        }}
        title="新しいお休みを設定"
        size="lg"
      >
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-3">お休み期間を選択</h3>
            <Calendar
              selectedStartDate={selectedStartDate}
              selectedEndDate={selectedEndDate}
              onStartDateChange={setSelectedStartDate}
              onEndDateChange={setSelectedEndDate}
              minDate={new Date()}
              existingHolidays={holidays.map(h => ({
                start: new Date(h.startDate),
                end: new Date(h.endDate)
              }))}
            />
          </div>

          {selectedStartDate && selectedEndDate && (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <p className="text-blue-800">
                <strong>選択した期間:</strong><br>
                {formatDate(selectedStartDate.toISOString())} ～ {formatDate(selectedEndDate.toISOString())}<br>
                <span className="text-sm">
                  ({calculateDays(selectedStartDate.toISOString(), selectedEndDate.toISOString())}日間)
                </span>
              </p>
            </div>
          )}

          <div>
            <label htmlFor="reason" className="block text-sm font-medium text-gray-700 mb-2">
              理由（任意）
            </label>
            <textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="お休みの理由があれば入力してください"
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              rows={3}
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <div className="flex space-x-3 justify-end">
            <Button
              variant="outline"
              onClick={() => {
                setShowNewHolidayModal(false)
                setSelectedStartDate(null)
                setSelectedEndDate(null)
                setReason('')
                setError('')
              }}
              disabled={saving}
            >
              キャンセル
            </Button>
            <Button
              onClick={handleCreateHoliday}
              disabled={saving || !selectedStartDate || !selectedEndDate}
            >
              {saving ? '設定中...' : 'お休みを設定'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}