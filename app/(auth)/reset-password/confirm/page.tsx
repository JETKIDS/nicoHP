'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'

import { passwordResetSchema, type PasswordResetData } from '@/lib/validations/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FormField, FormError, FormSuccess, PasswordStrength } from '@/components/forms'

export default function ResetPasswordConfirmPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<string>('')

  const token = searchParams.get('token')

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors }
  } = useForm<PasswordResetData>({
    resolver: zodResolver(passwordResetSchema)
  })

  const password = watch('password')

  useEffect(() => {
    if (token) {
      setValue('token', token)
    } else {
      setError('無効なリセットトークンです。')
    }
  }, [token, setValue])

  const onSubmit = async (data: PasswordResetData) => {
    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch('/api/auth/reset-password/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error?.message || 'パスワード変更中にエラーが発生しました')
        return
      }

      setSuccess('パスワードが正常に変更されました。ログインページに移動します。')
      
      // 2秒後にログインページにリダイレクト
      setTimeout(() => {
        router.push('/login')
      }, 2000)

    } catch (error) {
      console.error('Password reset confirm error:', error)
      setError('パスワード変更中にエラーが発生しました。もう一度お試しください。')
    } finally {
      setIsLoading(false)
    }
  }

  if (!token) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-center text-2xl font-bold text-gray-900">
            無効なリンク
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            パスワードリセットリンクが無効です
          </p>
        </div>

        <div className="text-center">
          <Link
            href="/reset-password"
            className="font-medium text-primary-600 hover:text-primary-500"
          >
            パスワードリセットをやり直す
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-center text-2xl font-bold text-gray-900">
          新しいパスワード設定
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          新しいパスワードを入力してください
        </p>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        {error && <FormError message={error} />}
        {success && <FormSuccess message={success} />}

        <input type="hidden" {...register('token')} />

        <FormField
          label="新しいパスワード"
          required
          error={errors.password?.message}
          description="8文字以上で、大文字・小文字・数字・特殊文字を含めてください"
        >
          <Input
            type="password"
            autoComplete="new-password"
            error={!!errors.password}
            {...register('password')}
          />
          <PasswordStrength password={password || ''} />
        </FormField>

        <FormField
          label="パスワード確認"
          required
          error={errors.confirmPassword?.message}
        >
          <Input
            type="password"
            autoComplete="new-password"
            error={!!errors.confirmPassword}
            {...register('confirmPassword')}
          />
        </FormField>

        <Button
          type="submit"
          loading={isLoading}
          className="w-full"
        >
          パスワードを変更
        </Button>
      </form>

      <div className="text-center">
        <Link
          href="/login"
          className="text-sm font-medium text-primary-600 hover:text-primary-500"
        >
          ログインページに戻る
        </Link>
      </div>
    </div>
  )
}