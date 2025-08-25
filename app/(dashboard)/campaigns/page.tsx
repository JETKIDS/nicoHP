'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { Button } from '@/components/ui/button'

interface Campaign {
  id: string
  title: string
  description: string
  startDate: string
  endDate: string
  maxParticipants: number | null
  participantCount: number
  isParticipating: boolean
}

export default function CampaignsPage() {
  const router = useRouter()
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    fetchCampaigns()
  }, [])

  const fetchCampaigns = async () => {
    try {
      const response = await fetch('/api/campaigns')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'キャンペーンの取得に失敗しました')
      }

      setCampaigns(data.data)
    } catch (error) {
      console.error('Campaigns fetch error:', error)
      setError(error instanceof Error ? error.message : 'エラーが発生しました')
    } finally {
      setLoading(false)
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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">キャンペーン</h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      {campaigns.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📢</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            実施中のキャンペーンはありません
          </h3>
          <p className="text-gray-500">
            新しいキャンペーンが開始されましたら、こちらでお知らせいたします。
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign) => (
            <div
              key={campaign.id}
              className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-gray-900 line-clamp-2">
                    {campaign.title}
                  </h3>
                  {campaign.isParticipating && (
                    <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full">
                      参加済み
                    </span>
                  )}
                </div>
                
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {campaign.description}
                </p>
                
                <div className="space-y-2 text-sm text-gray-500 mb-4">
                  <div className="flex items-center">
                    <span className="w-16 font-medium">期間:</span>
                    <span>
                      {formatDate(campaign.startDate)} ～ {formatDate(campaign.endDate)}
                    </span>
                  </div>
                  
                  {campaign.maxParticipants && (
                    <div className="flex items-center">
                      <span className="w-16 font-medium">参加者:</span>
                      <span>
                        {campaign.participantCount} / {campaign.maxParticipants}名
                      </span>
                    </div>
                  )}
                </div>
                
                <Link href={`/dashboard/campaigns/${campaign.id}`}>
                  <Button 
                    variant="outline" 
                    className="w-full"
                  >
                    詳細を見る
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}