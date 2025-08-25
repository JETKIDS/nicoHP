import { ReactNode } from 'react'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface FormFieldProps {
  label?: string
  required?: boolean
  error?: string
  children: ReactNode
  className?: string
  description?: string
}

export function FormField({ 
  label, 
  required, 
  error, 
  children, 
  className,
  description 
}: FormFieldProps) {
  return (
    <div className={cn('space-y-2', className)}>
      {label && (
        <Label required={required}>
          {label}
        </Label>
      )}
      {description && (
        <p className="text-sm text-gray-600">{description}</p>
      )}
      {children}
      {error && (
        <p className="text-sm text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}