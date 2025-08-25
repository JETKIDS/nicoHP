'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'

import { passwordResetRequestSchema, type PasswordResetRequestData } from '@/lib/validations/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FormField, FormError, FormSuccess } from '@/components/forms'

export default function ResetPasswordPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<string>('')

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<PasswordResetRequestData>({
    resolver: zodResolver(passwordResetRequestSchema)
  })

  const onSubmit = async (data: PasswordResetRequestData) => {
    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error?.message || 'パスワードリセット中にエラーが発生しました')
        return
      }

      setSuccess('パスワードリセット用のメールを送信しました。メールをご確認ください。')

    } catch (error) {
      console.error('Password reset error:', error)
      setError('パスワードリセット中にエラーが発生しました。もう一度お試しください。')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-center text-2xl font-bold text-gray-900">
          パスワードリセット
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          登録済みのメールアドレスを入力してください
        </p>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        {error && <FormError message={error} />}
        {success && <FormSuccess message={success} />}

        <FormField
          label="メールアドレス"
          required
          error={errors.email?.message}
          description="パスワードリセット用のメールを送信します"
        >
          <Input
            type="email"
            autoComplete="email"
            error={!!errors.email}
            {...register('email')}
          />
        </FormField>

        <Button
          type="submit"
          loading={isLoading}
          className="w-full"
        >
          リセットメールを送信
        </Button>
      </form>

      <div className="text-center space-y-2">
        <p className="text-sm text-gray-600">
          <Link
            href="/login"
            className="font-medium text-primary-600 hover:text-primary-500"
          >
            ログインページに戻る
          </Link>
        </p>
        <p className="text-sm text-gray-600">
          アカウントをお持ちでない方は{' '}
          <Link
            href="/register"
            className="font-medium text-primary-600 hover:text-primary-500"
          >
            新規登録
          </Link>
        </p>
      </div>
    </div>
  )
}