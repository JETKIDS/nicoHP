'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { NotificationBanner } from '@/components/features/notification-banner'
import { ConfirmationMessage } from '@/components/features/confirmation-message'
import { FormField, RadioGroup, Checkbox, Rating } from '@/components/forms'

interface Question {
  id: string
  question: string
  type: 'TEXT' | 'RADIO' | 'CHECKBOX' | 'RATING'
  options: string[] | null
  isRequired: boolean
  order: number
}

interface Survey {
  id: string
  title: string
  description: string
  isActive: boolean
  startDate: string | null
  endDate: string | null
  questions: Question[]
  totalResponses: number
  hasResponded: boolean
  userResponse: {
    id: string
    createdAt: string
    answers: Record<string, any>
  } | null
}

export default function SurveyDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [survey, setSurvey] = useState<Survey | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<string>('')
  const [showConfirmation, setShowConfirmation] = useState(false)

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm()

  const fetchSurvey = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/surveys/${params.id}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error?.message || 'アンケートの取得に失敗しました')
      }

      setSurvey(data.data)
      
      // 既存の回答がある場合は初期値を設定
      if (data.data.userResponse?.answers) {
        Object.entries(data.data.userResponse.answers).forEach(([questionId, answer]) => {
          setValue(questionId, answer)
        })
      }
      
      setError('')
    } catch (err) {
      console.error('Survey fetch error:', err)
      setError(err instanceof Error ? err.message : 'エラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSurvey()
  }, [params.id])

  const onSubmit = async (data: any) => {
    if (!survey) return

    try {
      setSubmitting(true)
      setError('')

      const response = await fetch(`/api/surveys/${survey.id}/responses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          responses: data
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error?.message || '回答の送信に失敗しました')
      }

      setSuccess('アンケートの回答を送信しました')
      setShowConfirmation(true)

    } catch (err) {
      console.error('Survey submit error:', err)
      setError(err instanceof Error ? err.message : 'エラーが発生しました')
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '未設定'
    return new Date(dateString).toLocaleDateString('ja-JP')
  }

  const renderQuestion = (question: Question) => {
    const fieldName = question.id
    const watchedValue = watch(fieldName)

    switch (question.type) {
      case 'TEXT':
        return (
          <FormField
            key={question.id}
            label={question.question}
            required={question.isRequired}
            error={errors[fieldName]?.message as string}
          >
            <Textarea
              {...register(fieldName, {
                required: question.isRequired ? '回答は必須です' : false
              })}
              placeholder="回答を入力してください"
              disabled={survey?.hasResponded}
            />
          </FormField>
        )

      case 'RADIO':
        if (!question.options) return null
        return (
          <FormField
            key={question.id}
            label={question.question}
            required={question.isRequired}
            error={errors[fieldName]?.message as string}
          >
            <RadioGroup
              options={question.options.map(option => ({
                value: option,
                label: option
              }))}
              {...register(fieldName, {
                required: question.isRequired ? '選択は必須です' : false
              })}
              disabled={survey?.hasResponded}
            />
          </FormField>
        )

      case 'CHECKBOX':
        if (!question.options) return null
        return (
          <FormField
            key={question.id}
            label={question.question}
            required={question.isRequired}
            error={errors[fieldName]?.message as string}
          >
            <div className="space-y-2">
              {question.options.map((option, index) => (
                <Checkbox
                  key={index}
                  label={option}
                  {...register(`${fieldName}.${index}`, {
                    validate: question.isRequired ? (value) => {
                      const checkedValues = Object.values(watch(fieldName) || {})
                      return checkedValues.some(v => v) || '少なくとも1つ選択してください'
                    } : undefined
                  })}
                  disabled={survey?.hasResponded}
                />
              ))}
            </div>
          </FormField>
        )

      case 'RATING':
        return (
          <FormField
            key={question.id}
            label={question.question}
            required={question.isRequired}
            error={errors[fieldName]?.message as string}
          >
            <Rating
              value={watchedValue || 0}
              onChange={(value) => setValue(fieldName, value)}
              readonly={survey?.hasResponded}
            />
            <input
              type="hidden"
              {...register(fieldName, {
                required: question.isRequired ? '評価は必須です' : false,
                min: question.isRequired ? { value: 1, message: '評価を選択してください' } : undefined
              })}
            />
          </FormField>
        )

      default:
        return null
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (error && !survey) {
    return (
      <div className="space-y-6">
        <NotificationBanner
          type="error"
          message={error}
        />
        <div className="text-center">
          <Button onClick={() => router.push('/surveys')}>
            アンケート一覧に戻る
          </Button>
        </div>
      </div>
    )
  }

  if (!survey) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500">アンケートが見つかりません</div>
        <Button 
          className="mt-4"
          onClick={() => router.push('/surveys')}
        >
          アンケート一覧に戻る
        </Button>
      </div>
    )
  }

  if (showConfirmation) {
    return (
      <ConfirmationMessage
        type="success"
        title="回答完了"
        message="アンケートの回答を送信しました。ご協力ありがとうございました。"
        details={[
          `アンケート: ${survey.title}`,
          `回答日時: ${new Date().toLocaleString('ja-JP')}`,
          `質問数: ${survey.questions.length}問`
        ]}
        primaryAction={{
          label: 'アンケート一覧に戻る',
          onClick: () => router.push('/surveys')
        }}
        secondaryAction={{
          label: '回答を確認',
          onClick: () => {
            setShowConfirmation(false)
            fetchSurvey()
          }
        }}
      />
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* ヘッダー */}
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push('/surveys')}
          >
            ← アンケート一覧
          </Button>
        </div>
        
        <h1 className="text-2xl font-bold text-gray-900">{survey.title}</h1>
        
        {survey.description && (
          <p className="mt-2 text-gray-600">{survey.description}</p>
        )}
        
        <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-500">
          <span>質問数: {survey.questions.length}問</span>
          <span>回答者数: {survey.totalResponses}人</span>
          {survey.endDate && (
            <span>期限: {formatDate(survey.endDate)}</span>
          )}
        </div>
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

      {survey.hasResponded && (
        <NotificationBanner
          type="info"
          title="回答済み"
          message={`${formatDate(survey.userResponse?.createdAt || null)} に回答済みです`}
        />
      )}

      {/* アンケートフォーム */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {survey.questions.map((question) => renderQuestion(question))}

        {!survey.hasResponded && (
          <div className="flex justify-end space-x-4 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/surveys')}
            >
              キャンセル
            </Button>
            <Button
              type="submit"
              loading={submitting}
            >
              回答を送信
            </Button>
          </div>
        )}
      </form>
    </div>
  )
}