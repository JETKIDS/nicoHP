'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'

interface CalendarProps {
  selectedStartDate?: Date | null
  selectedEndDate?: Date | null
  onStartDateChange?: (date: Date | null) => void
  onEndDateChange?: (date: Date | null) => void
  onDateRangeSelect?: (startDate: Date, endDate: Date | null) => void
  minDate?: Date
  maxDate?: Date
  disabledDates?: Date[]
  existingHolidays?: { start: Date; end: Date }[]
  className?: string
}

export function Calendar({
  selectedStartDate,
  selectedEndDate,
  onStartDateChange,
  onEndDateChange,
  onDateRangeSelect,
  minDate = new Date(),
  maxDate,
  disabledDates = [],
  existingHolidays = [],
  className
}: CalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectingEnd, setSelectingEnd] = useState(false)

  const today = new Date()
  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()

  // Get first day of month and number of days
  const firstDayOfMonth = new Date(year, month, 1)
  const lastDayOfMonth = new Date(year, month + 1, 0)
  const daysInMonth = lastDayOfMonth.getDate()
  const startingDayOfWeek = firstDayOfMonth.getDay()

  // Generate calendar days
  const calendarDays = []
  
  // Add empty cells for days before month starts
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(null)
  }
  
  // Add days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(new Date(year, month, day))
  }

  const isDateDisabled = (date: Date) => {
    if (date < minDate) return true
    if (maxDate && date > maxDate) return true
    
    // Check if date is in disabled dates
    if (disabledDates.some(disabledDate => 
      date.toDateString() === disabledDate.toDateString()
    )) return true
    
    // Check if date overlaps with existing holidays
    return existingHolidays.some(holiday => 
      date >= holiday.start && date <= holiday.end
    )
  }

  const isDateSelected = (date: Date) => {
    if (!selectedStartDate) return false
    
    if (!selectedEndDate) {
      return date.toDateString() === selectedStartDate.toDateString()
    }
    
    return date >= selectedStartDate && date <= selectedEndDate
  }

  const isDateInRange = (date: Date) => {
    if (!selectedStartDate || !selectedEndDate) return false
    return date > selectedStartDate && date < selectedEndDate
  }

  const handleDateClick = (date: Date) => {
    if (isDateDisabled(date)) return

    if (onStartDateChange && onEndDateChange) {
      // New API for individual date changes
      if (!selectedStartDate || (!selectingEnd && selectedStartDate)) {
        // Select start date
        onStartDateChange(date)
        onEndDateChange(null)
        setSelectingEnd(true)
      } else if (selectingEnd) {
        // Select end date
        if (date >= selectedStartDate) {
          onEndDateChange(date)
        } else {
          onStartDateChange(date)
          onEndDateChange(selectedStartDate)
        }
        setSelectingEnd(false)
      }
    } else if (onDateRangeSelect) {
      // Legacy API
      if (!selectedStartDate || (!selectingEnd && selectedStartDate)) {
        onDateRangeSelect(date, null)
        setSelectingEnd(true)
      } else if (selectingEnd) {
        if (date >= selectedStartDate) {
          onDateRangeSelect(selectedStartDate, date)
        } else {
          onDateRangeSelect(date, selectedStartDate)
        }
        setSelectingEnd(false)
      }
    }
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev)
      if (direction === 'prev') {
        newMonth.setMonth(prev.getMonth() - 1)
      } else {
        newMonth.setMonth(prev.getMonth() + 1)
      }
      return newMonth
    })
  }

  const monthNames = [
    '1月', '2月', '3月', '4月', '5月', '6月',
    '7月', '8月', '9月', '10月', '11月', '12月'
  ]

  const dayNames = ['日', '月', '火', '水', '木', '金', '土']

  return (
    <div className={cn('bg-white border border-gray-200 rounded-lg p-4', className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigateMonth('prev')}
        >
          ←
        </Button>
        <h2 className="text-lg font-semibold">
          {year}年 {monthNames[month]}
        </h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigateMonth('next')}
        >
          →
        </Button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {dayNames.map(day => (
          <div key={day} className="text-center text-sm font-medium text-gray-500 p-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((date, index) => {
          if (!date) {
            return <div key={index} className="p-2" />
          }

          const isDisabled = isDateDisabled(date)
          const isSelected = isDateSelected(date)
          const isInRange = isDateInRange(date)
          const isToday = date.toDateString() === today.toDateString()

          return (
            <button
              key={date.toISOString()}
              onClick={() => handleDateClick(date)}
              disabled={isDisabled}
              className={cn(
                'p-2 text-sm rounded-md transition-colors',
                {
                  'bg-blue-600 text-white': isSelected,
                  'bg-blue-100 text-blue-800': isInRange,
                  'bg-gray-100 text-gray-400 cursor-not-allowed': isDisabled,
                  'hover:bg-gray-100': !isDisabled && !isSelected && !isInRange,
                  'ring-2 ring-blue-500': isToday && !isSelected,
                  'text-gray-900': !isDisabled && !isSelected && !isInRange,
                }
              )}
            >
              {date.getDate()}
            </button>
          )
        })}
      </div>

      {/* Selection info */}
      {selectedStartDate && (
        <div className="mt-4 text-sm text-gray-600">
          <div>開始日: {selectedStartDate.toLocaleDateString('ja-JP')}</div>
          {selectedEndDate && (
            <div>終了日: {selectedEndDate.toLocaleDateString('ja-JP')}</div>
          )}
          {selectingEnd && !selectedEndDate && (
            <div className="text-blue-600">終了日を選択してください</div>
          )}
        </div>
      )}
    </div>
  )
}