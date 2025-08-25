'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { ConfirmationMessage } from '@/components/features/confirmation-message'

interface CampaignDetail {
  id: string
  title: string
  description: string
  startDate: string
  endDate: string
  maxParticipants: number | null
  participantCount: number
  isParticipating: boolean
  canApply: boolean
}

export default function CampaignDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [campaign, setCampaign] = useState<CampaignDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [error, setError] = useState<string>('')
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [applicationSuccess, setApplicationSuccess] = useState(false)

  useEffect(() => {
    fetchCampaign()
  }, [params.id])

  const fetchCampaign = async () => {
    try {
      const response = await fetch(`/api/campaigns/${params.id}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'キャンペーンの取得に失敗しました')
      }

      setCampaign(data.data)
    } catch (error) {
      console.error('Campaign fetch error:', error)
      setError(error instanceof Error ? error.message : 'エラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  const handleApply = async () => {
    if (!campaign) return

    setApplying(true)
    setError('')

    try {
      const response = await fetch(`/api/campaigns/${params.id}/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || '申し込みに失敗しました')
      }

      setApplicationSuccess(true)
      setShowConfirmModal(false)
      
      // キャンペーン情報を再取得
      await fetchCampaign()
    } catch (error) {
      console.error('Campaign application error:', error)
      setError(error instanceof Error ? error.message : 'エラーが発生しました')
    } finally {
      setApplying(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <LoadingSpinner />
      </div>
    )
  }

  if (error && !campaign) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/campaigns">
            <Button variant="outline">← キャンペーン一覧に戻る</Button>
          </Link>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    )
  }

  if (!campaign) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/campaigns">
            <Button variant="outline">← キャンペーン一覧に戻る</Button>
          </Link>
        </div>
        <div className="text-center py-12">
          <p className="text-gray-500">キャンペーンが見つかりません</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Link href="/dashboard/campaigns">
          <Button variant="outline">← キャンペーン一覧に戻る</Button>
        </Link>
      </div>

      {applicationSuccess && (
        <ConfirmationMessage
          type="success"
          title="申し込み完了"
          message="キャンペーンへの申し込みが完了しました。確認メールをお送りしましたのでご確認ください。"
          onClose={() => setApplicationSuccess(false)}
        />
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md border border-gray-200">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h1 className="text-2xl font-bold text-gray-900">
              {campaign.title}
            </h1>
            {campaign.isParticipating && (
              <span className="bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full">
                参加済み
              </span>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-gray-500">実施期間</span>
                <p className="text-gray-900">
                  {formatDate(campaign.startDate)} ～ {formatDate(campaign.endDate)}
                </p>
              </div>
              
              {campaign.maxParticipants && (
                <div>
                  <span className="text-sm font-medium text-gray-500">参加者数</span>
                  <p className="text-gray-900">
                    {campaign.participantCount} / {campaign.maxParticipants}名
                    {campaign.maxParticipants - campaign.participantCount <= 5 && (
                      <span className="text-orange-600 text-sm ml-2">
                        (残り{campaign.maxParticipants - campaign.participantCount}名)
                      </span>
                    )}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">キャンペーン詳細</h2>
            <div className="prose max-w-none">
              <p className="text-gray-700 whitespace-pre-line">
                {campaign.description}
              </p>
            </div>
          </div>

          {campaign.canApply && (
            <div className="flex justify-center">
              <Button
                onClick={() => setShowConfirmModal(true)}
                className="px-8 py-3"
                disabled={applying}
              >
                {applying ? '申し込み中...' : 'このキャンペーンに申し込む'}
              </Button>
            </div>
          )}

          {campaign.isParticipating && (
            <div className="bg-green-50 border border-green-200 rounded-md p-4">
              <p className="text-green-800 text-center">
                このキャンペーンに参加済みです
              </p>
            </div>
          )}

          {!campaign.canApply && !campaign.isParticipating && (
            <div className="bg-gray-50 border border-gray-200 rounded-md p-4">
              <p className="text-gray-600 text-center">
                このキャンペーンは申し込みできません
              </p>
            </div>
          )}
        </div>
      </div>

      {/* 申し込み確認モーダル */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="キャンペーン申し込み確認"
      >
        <div className="space-y-4">
          <p className="text-gray-700">
            「{campaign.title}」に申し込みますか？
          </p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
            <p className="text-blue-800 text-sm">
              申し込み後、詳細については後日ご連絡いたします。
            </p>
          </div>

          <div className="flex space-x-3 justify-end">
            <Button
              variant="outline"
              onClick={() => setShowConfirmModal(false)}
              disabled={applying}
            >
              キャンセル
            </Button>
            <Button
              onClick={handleApply}
              disabled={applying}
            >
              {applying ? '申し込み中...' : '申し込む'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}