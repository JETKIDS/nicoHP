'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { Button } from '@/components/ui/button'
import { ConfirmationMessage } from '@/components/features/confirmation-message'

export default function LineLinkPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session, status } = useSession()
  const [linking, setLinking] = useState(false)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState(false)

  const lineUserId = searchParams.get('userId')

  useEffect(() => {
    if (status === 'unauthenticated') {
      // 未認証の場合はログインページにリダイレクト
      router.push(`/login?callbackUrl=${encodeURIComponent(window.location.href)}`)
    }
  }, [status, router])

  const handleLinkAccount = async () => {
    if (!lineUserId) {
      setError('LINE User IDが取得できませんでした')
      return
    }

    setLinking(true)
    setError('')

    try {
      const response = await fetch('/api/line/link-account', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          lineUserId
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'アカウント連携に失敗しました')
      }

      setSuccess(true)
    } catch (error) {
      console.error('LINE account link error:', error)
      setError(error instanceof Error ? error.message : 'エラーが発生しました')
    } finally {
      setLinking(false)
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <LoadingSpinner />
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 text-center">
            <h1 className="text-xl font-semibold text-gray-900 mb-4">
              ログインが必要です
            </h1>
            <p className="text-gray-600 mb-6">
              LINEアカウント連携にはログインが必要です。
            </p>
            <Link href="/login">
              <Button>ログインする</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!lineUserId) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="max-w-md w-full mx-4">
          <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 text-center">
            <h1 className="text-xl font-semibold text-gray-900 mb-4">
              エラー
            </h1>
            <p className="text-gray-600 mb-6">
              LINE User IDが取得できませんでした。LINEアプリから再度お試しください。
            </p>
            <Link href="/dashboard">
              <Button variant="outline">ダッシュボードに戻る</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex justify-center items-center">
        <div className="max-w-md w-full mx-4">
          <ConfirmationMessage
            type="success"
            title="アカウント連携完了"
            message="LINEアカウントとの連携が完了しました。これからLINEで各種手続きの完了通知をお送りします。"
            onClose={() => router.push('/dashboard')}
          />
          <div className="text-center mt-6">
            <Link href="/dashboard">
              <Button>ダッシュボードに戻る</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex justify-center items-center">
      <div className="max-w-md w-full mx-4">
        <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl">📱</span>
            </div>
            <h1 className="text-xl font-semibold text-gray-900 mb-2">
              LINEアカウント連携
            </h1>
            <p className="text-gray-600">
              LINEアカウントと連携すると、各種手続きの完了通知をLINEで受け取ることができます。
            </p>
          </div>

          {session && (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
              <p className="text-blue-800 text-sm">
                <strong>連携するアカウント:</strong><br>
                {session.user.name} ({session.user.email})
              </p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <Button
              onClick={handleLinkAccount}
              disabled={linking}
              className="w-full"
            >
              {linking ? '連携中...' : 'アカウントを連携する'}
            </Button>
            
            <Link href="/dashboard">
              <Button variant="outline" className="w-full">
                後で連携する
              </Button>
            </Link>
          </div>

          <div className="mt-6 text-xs text-gray-500 text-center">
            <p>
              連携後、LINEで以下の通知を受け取ることができます：<br>
              • 数量変更完了通知<br>
              • お休み手続き完了通知<br>
              • キャンペーン申し込み完了通知
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}