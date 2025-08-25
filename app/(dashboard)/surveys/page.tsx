'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { NotificationBanner } from '@/components/features/notification-banner'

interface Survey {
  id: string
  title: string
  description: string
  isActive: boolean
  startDate: string | null
  endDate: string | null
  createdAt: string
  questionCount: number
  requiredQuestionCount: number
  totalResponses: number
  hasResponded: boolean
  respondedAt: string | null
}

export default function SurveysPage() {
  const [surveys, setSurveys] = useState<Survey[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('active')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const statusOptions = [
    { value: 'active', label: '回答可能' },
    { value: 'all', label: 'すべて' }
  ]

  const fetchSurveys = async (page: number = 1) => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        status: statusFilter
      })

      const response = await fetch(`/api/surveys?${params}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error?.message || 'アンケート一覧の取得に失敗しました')
      }

      setSurveys(data.data)
      setTotalPages(parseInt(response.headers.get('X-Total-Pages') || '1'))
      setCurrentPage(page)
      setError('')
    } catch (err) {
      console.error('Survey fetch error:', err)
      setError(err instanceof Error ? err.message : 'エラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSurveys(1)
  }, [statusFilter])

  const filteredSurveys = surveys.filter(survey =>
    survey.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    survey.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '未設定'
    return new Date(dateString).toLocaleDateString('ja-JP')
  }

  const getSurveyStatus = (survey: Survey) => {
    if (survey.hasResponded) {
      return { text: '回答済み', color: 'text-green-600 bg-green-50' }
    }
    if (!survey.isActive) {
      return { text: '停止中', color: 'text-gray-600 bg-gray-50' }
    }
    
    const now = new Date()
    const startDate = survey.startDate ? new Date(survey.startDate) : null
    const endDate = survey.endDate ? new Date(survey.endDate) : null
    
    if (startDate && startDate > now) {
      return { text: '開始前', color: 'text-yellow-600 bg-yellow-50' }
    }
    if (endDate && endDate < now) {
      return { text: '終了', color: 'text-red-600 bg-red-50' }
    }
    
    return { text: '回答可能', color: 'text-blue-600 bg-blue-50' }
  }

  if (loading && surveys.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">アンケート</h1>
        <p className="mt-1 text-sm text-gray-600">
          利用可能なアンケートに回答してください
        </p>
      </div>

      {error && (
        <NotificationBanner
          type="error"
          message={error}
          onDismiss={() => setError('')}
        />
      )}

      {/* フィルター */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            type="text"
            placeholder="アンケートを検索..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={statusOptions}
          />
        </div>
      </div>

      {/* アンケート一覧 */}
      {filteredSurveys.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-500">
            {searchTerm ? '検索条件に一致するアンケートが見つかりません' : 'アンケートがありません'}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSurveys.map((survey) => {
            const status = getSurveyStatus(survey)
            const canAnswer = status.text === '回答可能'
            
            return (
              <div
                key={survey.id}
                className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {survey.title}
                      </h3>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${status.color}`}>
                        {status.text}
                      </span>
                    </div>
                    
                    {survey.description && (
                      <p className="text-gray-600 mb-3">
                        {survey.description}
                      </p>
                    )}
                    
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                      <span>質問数: {survey.questionCount}問</span>
                      {survey.requiredQuestionCount > 0 && (
                        <span>必須: {survey.requiredQuestionCount}問</span>
                      )}
                      <span>回答者数: {survey.totalResponses}人</span>
                      {survey.endDate && (
                        <span>期限: {formatDate(survey.endDate)}</span>
                      )}
                    </div>
                    
                    {survey.hasResponded && survey.respondedAt && (
                      <div className="mt-2 text-sm text-green-600">
                        {formatDate(survey.respondedAt)} に回答済み
                      </div>
                    )}
                  </div>
                  
                  <div className="ml-4">
                    {canAnswer ? (
                      <Link href={`/surveys/${survey.id}`}>
                        <Button>
                          回答する
                        </Button>
                      </Link>
                    ) : survey.hasResponded ? (
                      <Link href={`/surveys/${survey.id}`}>
                        <Button variant="outline">
                          回答を確認
                        </Button>
                      </Link>
                    ) : (
                      <Button disabled>
                        回答不可
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* ページネーション */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2">
          <Button
            variant="outline"
            onClick={() => fetchSurveys(currentPage - 1)}
            disabled={currentPage <= 1 || loading}
          >
            前へ
          </Button>
          
          <span className="text-sm text-gray-600">
            {currentPage} / {totalPages}
          </span>
          
          <Button
            variant="outline"
            onClick={() => fetchSurveys(currentPage + 1)}
            disabled={currentPage >= totalPages || loading}
          >
            次へ
          </Button>
        </div>
      )}
    </div>
  )
}