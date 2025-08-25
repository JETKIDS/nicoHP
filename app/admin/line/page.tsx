'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { NotificationBanner } from '@/components/features/notification-banner'
import { ConfirmationMessage } from '@/components/features/confirmation-message'
import { FormField } from '@/components/forms'

export default function AdminLinePage() {
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<string>('')
  const [showConfirmation, setShowConfirmation] = useState(false)

  const handleBroadcast = async () => {
    if (!message.trim()) {
      setError('メッセージを入力してください')
      return
    }

    if (message.length > 2000) {
      setError('メッセージは2000文字以内で入力してください')
      return
    }

    setShowConfirmation(true)
  }

  const confirmBroadcast = async () => {
    try {
      setSending(true)
      setError('')
      setShowConfirmation(false)

      const response = await fetch('/api/line/broadcast', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message.trim()
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error?.message || 'LINE配信に失敗しました')
      }

      setSuccess('LINE一斉配信を送信しました')
      setMessage('')

    } catch (err) {
      console.error('LINE broadcast error:', err)
      setError(err instanceof Error ? err.message : 'エラーが発生しました')
    } finally {
      setSending(false)
    }
  }

  const cancelBroadcast = () => {
    setShowConfirmation(false)
  }

  if (showConfirmation) {
    return (
      <div className="max-w-2xl mx-auto">
        <ConfirmationMessage
          type="warning"
          title="LINE一斉配信の確認"
          message="以下のメッセージをLINE連携している全ユーザーに送信します。よろしいですか？"
          details={[
            `メッセージ: ${message}`,
            `文字数: ${message.length}文字`,
            '※送信後は取り消しできません'
          ]}
          primaryAction={{
            label: '送信する',
            onClick: confirmBroadcast,
            loading: sending
          }}
          secondaryAction={{
            label: 'キャンセル',
            onClick: cancelBroadcast
          }}
        />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* ヘッダー */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">LINE配信管理</h1>
        <p className="mt-1 text-sm text-gray-600">
          LINE連携しているユーザーに一斉配信を送信できます
        </p>
      </div>

      {error && (
        <NotificationBanner
          type="error"
          message={error}
          onDismiss={() => setError('')}
        />
      )}

      {success && (
        <NotificationBanner
          type="success"
          message={success}
          onDismiss={() => setSuccess('')}
        />
      )}

      {/* 配信フォーム */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            一斉配信メッセージ
          </h3>
          
          <div className="space-y-4">
            <FormField
              label="配信メッセージ"
              required
              error={error && !message.trim() ? 'メッセージを入力してください' : ''}
            >
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="配信するメッセージを入力してください..."
                rows={8}
                maxLength={2000}
              />
              <div className="mt-2 text-sm text-gray-500 text-right">
                {message.length}/2000文字
              </div>
            </FormField>

            <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <span className="text-yellow-400">⚠️</span>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800">
                    配信前の確認事項
                  </h3>
                  <div className="mt-2 text-sm text-yellow-700">
                    <ul className="list-disc list-inside space-y-1">
                      <li>メッセージは全てのLINE連携ユーザーに送信されます</li>
                      <li>送信後は取り消しできません</li>
                      <li>営業時間外の配信は控えることをお勧めします</li>
                      <li>頻繁な配信はユーザーの迷惑になる可能性があります</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <Button
                variant="outline"
                onClick={() => setMessage('')}
                disabled={sending || !message.trim()}
              >
                クリア
              </Button>
              <Button
                onClick={handleBroadcast}
                disabled={sending || !message.trim()}
                loading={sending}
              >
                配信内容を確認
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 配信履歴・統計 */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            配信統計
          </h3>
          <div className="text-sm text-gray-600">
            <p>配信履歴と詳細な統計情報は今後のアップデートで追加予定です。</p>
          </div>
        </div>
      </div>

      {/* 使用例 */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            メッセージ例
          </h3>
          <div className="space-y-4">
            <div className="border border-gray-200 rounded-md p-3">
              <h4 className="font-medium text-gray-900 mb-2">お知らせ例</h4>
              <p className="text-sm text-gray-600">
                【牛乳屋さん】重要なお知らせ<br/>
                <br/>
                いつもご利用いただきありがとうございます。<br/>
                <br/>
                システムメンテナンスのため、下記の時間帯はサービスをご利用いただけません。<br/>
                <br/>
                日時：○月○日（○）午前2:00〜午前6:00<br/>
                <br/>
                ご不便をおかけしますが、よろしくお願いいたします。
              </p>
            </div>
            <div className="border border-gray-200 rounded-md p-3">
              <h4 className="font-medium text-gray-900 mb-2">キャンペーン告知例</h4>
              <p className="text-sm text-gray-600">
                【牛乳屋さん】新キャンペーン開始！<br/>
                <br/>
                春の新商品キャンペーンを開始しました🌸<br/>
                <br/>
                期間限定で特別価格でご提供いたします。<br/>
                詳細はポータルサイトをご確認ください。<br/>
                <br/>
                https://example.com/campaigns
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}