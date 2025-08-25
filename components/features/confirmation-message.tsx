'use client'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface ConfirmationMessageProps {
  type?: 'success' | 'info' | 'warning'
  title: string
  message: string
  details?: string[]
  primaryAction?: {
    label: string
    onClick: () => void
  }
  secondaryAction?: {
    label: string
    onClick: () => void
  }
  className?: string
}

export function ConfirmationMessage({
  type = 'success',
  title,
  message,
  details,
  primaryAction,
  secondaryAction,
  className
}: ConfirmationMessageProps) {
  const typeStyles = {
    success: {
      container: 'bg-green-50 border-green-200',
      icon: 'text-green-400',
      title: 'text-green-800',
      message: 'text-green-700',
      iconPath: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
    },
    info: {
      container: 'bg-blue-50 border-blue-200',
      icon: 'text-blue-400',
      title: 'text-blue-800',
      message: 'text-blue-700',
      iconPath: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
    },
    warning: {
      container: 'bg-yellow-50 border-yellow-200',
      icon: 'text-yellow-400',
      title: 'text-yellow-800',
      message: 'text-yellow-700',
      iconPath: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z'
    }
  }

  const styles = typeStyles[type]

  return (
    <div className={cn(
      'border rounded-lg p-6 text-center',
      styles.container,
      className
    )}>
      {/* Icon */}
      <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-white mb-4">
        <svg 
          className={cn('h-6 w-6', styles.icon)} 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
          strokeWidth="2"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            d={styles.iconPath} 
          />
        </svg>
      </div>

      {/* Title */}
      <h3 className={cn('text-lg font-medium mb-2', styles.title)}>
        {title}
      </h3>

      {/* Message */}
      <p className={cn('text-sm mb-4', styles.message)}>
        {message}
      </p>

      {/* Details */}
      {details && details.length > 0 && (
        <div className={cn('text-left bg-white rounded-md p-4 mb-4 border', styles.message)}>
          <ul className="space-y-1">
            {details.map((detail, index) => (
              <li key={index} className="flex items-start">
                <span className="text-gray-400 mr-2">•</span>
                <span className="text-sm">{detail}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Actions */}
      {(primaryAction || secondaryAction) && (
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {primaryAction && (
            <Button
              onClick={primaryAction.onClick}
              className="min-w-[120px]"
            >
              {primaryAction.label}
            </Button>
          )}
          {secondaryAction && (
            <Button
              variant="outline"
              onClick={secondaryAction.onClick}
              className="min-w-[120px]"
            >
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}