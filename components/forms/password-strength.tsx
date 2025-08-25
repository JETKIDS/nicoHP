'use client'

import { passwordStrengthCheck } from '@/lib/validations/auth'
import { cn } from '@/lib/utils'

interface PasswordStrengthProps {
  password: string
  className?: string
}

export function PasswordStrength({ password, className }: PasswordStrengthProps) {
  if (!password) return null

  const strength = passwordStrengthCheck(password)
  const requirements = [
    { key: 'hasUpperCase', label: '大文字を含む', met: strength.hasUpperCase },
    { key: 'hasLowerCase', label: '小文字を含む', met: strength.hasLowerCase },
    { key: 'hasNumbers', label: '数字を含む', met: strength.hasNumbers },
    { key: 'hasSpecialChar', label: '特殊文字を含む', met: strength.hasSpecialChar },
  ]

  const metCount = requirements.filter(req => req.met).length
  const strengthLevel = metCount === 4 ? 'strong' : metCount >= 2 ? 'medium' : 'weak'

  const strengthColors = {
    weak: 'text-red-600',
    medium: 'text-yellow-600',
    strong: 'text-green-600'
  }

  const strengthLabels = {
    weak: '弱い',
    medium: '普通',
    strong: '強い'
  }

  return (
    <div className={cn('mt-2 space-y-2', className)}>
      <div className="flex items-center space-x-2">
        <span className="text-sm text-gray-600">パスワード強度:</span>
        <span className={cn('text-sm font-medium', strengthColors[strengthLevel])}>
          {strengthLabels[strengthLevel]}
        </span>
      </div>
      
      <div className="space-y-1">
        {requirements.map((req) => (
          <div key={req.key} className="flex items-center space-x-2">
            <div className={cn(
              'w-4 h-4 rounded-full flex items-center justify-center',
              req.met ? 'bg-green-100' : 'bg-gray-100'
            )}>
              {req.met ? (
                <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-3 h-3 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <span className={cn(
              'text-sm',
              req.met ? 'text-green-600' : 'text-gray-500'
            )}>
              {req.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}