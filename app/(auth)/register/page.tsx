'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'

import { registerSchema, type RegisterFormData } from '@/lib/validations/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/forms/checkbox'
import { FormField, FormError, FormSuccess, PasswordStrength } from '@/components/forms'

export default function RegisterPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<string>('')

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors }
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema)
  })

  const password = watch('password')

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true)
    setError('')
    setSuccess('')

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      const result = await response.json()

      if (!response.ok) {
        setError(result.error?.message || '登録中にエラーが発生しました')
        return
      }

      setSuccess('アカウントが正常に作成されました。ログインページに移動します。')
      
      // 2秒後にログインページにリダイレクト
      setTimeout(() => {
        router.push('/login')
      }, 2000)

    } catch (error) {
      console.error('Registration error:', error)
      setError('登録中にエラーが発生しました。もう一度お試しください。')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-center text-2xl font-bold text-gray-900">
          新規登録
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          アカウントを作成してください
        </p>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        {error && <FormError message={error} />}
        {success && <FormSuccess message={success} />}

        <FormField
          label="お名前"
          required
          error={errors.name?.message}
        >
          <Input
            type="text"
            autoComplete="name"
            error={!!errors.name}
            {...register('name')}
          />
        </FormField>

        <FormField
          label="メールアドレス"
          required
          error={errors.email?.message}
        >
          <Input
            type="email"
            autoComplete="email"
            error={!!errors.email}
            {...register('email')}
          />
        </FormField>

        <FormField
          label="電話番号"
          required
          error={errors.phone?.message}
          description="例: 03-1234-5678"
        >
          <Input
            type="tel"
            autoComplete="tel"
            placeholder="03-1234-5678"
            error={!!errors.phone}
            {...register('phone')}
          />
        </FormField>

        <FormField
          label="住所"
          required
          error={errors.address?.message}
          description="配達先の住所を詳しく入力してください"
        >
          <Textarea
            autoComplete="address-line1"
            placeholder="〒123-4567 東京都○○区○○町1-2-3 ○○マンション101号室"
            error={!!errors.address}
            {...register('address')}
          />
        </FormField>

        <FormField
          label="パスワード"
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

        <FormField error={errors.agreeToTerms?.message}>
          <Checkbox
            label={
              <span>
                <Link
                  href="/terms"
                  target="_blank"
                  className="text-primary-600 hover:text-primary-500 underline"
                >
                  利用規約
                </Link>
                に同意します
              </span>
            }
            error={!!errors.agreeToTerms}
            {...register('agreeToTerms')}
          />
        </FormField>

        <Button
          type="submit"
          loading={isLoading}
          className="w-full"
        >
          アカウントを作成
        </Button>
      </form>

      <div className="text-center">
        <p className="text-sm text-gray-600">
          すでにアカウントをお持ちの方は{' '}
          <Link
            href="/login"
            className="font-medium text-primary-600 hover:text-primary-500"
          >
            ログイン
          </Link>
        </p>
      </div>
    </div>
  )
}