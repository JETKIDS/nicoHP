import { InputHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

interface RadioOption {
  value: string
  label: string
  disabled?: boolean
}

export interface RadioGroupProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  options: RadioOption[]
  error?: boolean
  orientation?: 'horizontal' | 'vertical'
}

const RadioGroup = forwardRef<HTMLInputElement, RadioGroupProps>(
  ({ className, options, error, name, orientation = 'vertical', ...props }, ref) => {
    const groupName = name || `radio-group-${Math.random().toString(36).substr(2, 9)}`

    return (
      <div className={cn(
        'space-y-2',
        {
          'flex flex-wrap gap-4': orientation === 'horizontal',
        },
        className
      )}>
        {options.map((option, index) => {
          const radioId = `${groupName}-${option.value}`
          
          return (
            <div key={option.value} className="flex items-center space-x-2">
              <input
                type="radio"
                id={radioId}
                name={groupName}
                value={option.value}
                disabled={option.disabled}
                className={cn(
                  'h-4 w-4 border-gray-300 text-primary-600 focus:ring-primary-500 focus:ring-2',
                  {
                    'border-red-500': error,
                  }
                )}
                ref={index === 0 ? ref : undefined}
                {...props}
              />
              <label 
                htmlFor={radioId}
                className={cn(
                  'text-sm font-medium text-gray-700 cursor-pointer',
                  {
                    'text-gray-400 cursor-not-allowed': option.disabled,
                  }
                )}
              >
                {option.label}
              </label>
            </div>
          )
        })}
      </div>
    )
  }
)

RadioGroup.displayName = 'RadioGroup'

export { RadioGroup }