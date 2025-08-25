'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { NotificationBanner } from '@/components/features/notification-banner'

interface DashboardStats {
  surveys: {
    total: number
    active: number
    totalResponses: number
  }
  campaigns: {
    total: number
    active: number
    totalApplications: number
  }
  applications: {
    total: number
    pending: number
    approved: number
    rejected: number
  }
  users: {
    total: number
    lineLinked: number
  }
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  const fetchStats = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/dashboard/stats')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error?.message || '統計データの取得に失敗しました')
      }

      setStats(data.data)
      setError('')
    } catch (err) {
      console.error('Dashboard stats fetch error:', err)
      setError(err instanceof Error ? err.message : 'エラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  if (loading) {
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
        <h1 className="text-2xl font-bold text-gray-900">管理者ダッシュボード</h1>
        <p className="mt-1 text-sm text-gray-600">
          システム全体の統計情報と管理機能へのアクセス
        </p>
      </div>

      {error && (
        <NotificationBanner
          type="error"
          message={error}
          onDismiss={() => setError('')}
        />
      )}

      {/* 統計カード */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* アンケート統計 */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <span className="text-2xl">📝</span>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      アンケート
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.surveys.total}件
                    </dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>実施中: {stats.surveys.active}件</span>
                  <span>回答数: {stats.surveys.totalResponses}</span>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-5 py-3">
              <div className="text-sm">
                <Link href="/admin/surveys" className="font-medium text-blue-600 hover:text-blue-500">
                  管理画面へ →
                </Link>
              </div>
            </div>
          </div>

          {/* キャンペーン統計 */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <span className="text-2xl">🎯</span>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      キャンペーン
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.campaigns.total}件
                    </dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>実施中: {stats.campaigns.active}件</span>
                  <span>申込数: {stats.campaigns.totalApplications}</span>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-5 py-3">
              <div className="text-sm">
                <Link href="/admin/campaigns" className="font-medium text-blue-600 hover:text-blue-500">
                  管理画面へ →
                </Link>
              </div>
            </div>
          </div>

          {/* 申し込み統計 */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <span className="text-2xl">📋</span>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      新規申し込み
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.applications.total}件
                    </dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4">
                <div className="grid grid-cols-3 gap-1 text-xs text-gray-600">
                  <div className="text-center">
                    <div className="font-medium text-yellow-600">{stats.applications.pending}</div>
                    <div>待機中</div>
                  </div>
                  <div className="text-center">
                    <div className="font-medium text-green-600">{stats.applications.approved}</div>
                    <div>承認済</div>
                  </div>
                  <div className="text-center">
                    <div className="font-medium text-red-600">{stats.applications.rejected}</div>
                    <div>却下</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-5 py-3">
              <div className="text-sm">
                <Link href="/admin/applications" className="font-medium text-blue-600 hover:text-blue-500">
                  管理画面へ →
                </Link>
              </div>
            </div>
          </div>

          {/* ユーザー統計 */}
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <span className="text-2xl">👥</span>
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">
                      ユーザー
                    </dt>
                    <dd className="text-lg font-medium text-gray-900">
                      {stats.users.total}人
                    </dd>
                  </dl>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>LINE連携: {stats.users.lineLinked}人</span>
                  <span>連携率: {Math.round((stats.users.lineLinked / stats.users.total) * 100)}%</span>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 px-5 py-3">
              <div className="text-sm">
                <Link href="/admin/line" className="font-medium text-blue-600 hover:text-blue-500">
                  LINE配信へ →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* クイックアクション */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            クイックアクション
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/admin/surveys">
              <Button variant="outline" className="w-full justify-start">
                <span className="mr-2">📝</span>
                アンケート管理
              </Button>
            </Link>
            <Link href="/admin/campaigns">
              <Button variant="outline" className="w-full justify-start">
                <span className="mr-2">🎯</span>
                キャンペーン管理
              </Button>
            </Link>
            <Link href="/admin/applications">
              <Button variant="outline" className="w-full justify-start">
                <span className="mr-2">📋</span>
                申し込み管理
              </Button>
            </Link>
            <Link href="/admin/line">
              <Button variant="outline" className="w-full justify-start">
                <span className="mr-2">📱</span>
                LINE配信
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* 最近の活動 */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            最近の活動
          </h3>
          <div className="text-sm text-gray-600">
            <p>詳細な活動ログは各管理画面でご確認ください。</p>
          </div>
        </div>
      </div>
    </div>
  )
}