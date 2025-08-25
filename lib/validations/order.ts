import { z } from 'zod'

// 数量変更スキーマ
export const quantityChangeSchema = z.object({
  productId: z
    .string()
    .min(1, '商品IDが必要です'),
  quantity: z
    .number()
    .int('数量は整数で入力してください')
    .min(1, '数量は1以上で入力してください')
    .max(100, '数量は100以下で入力してください'),
  frequency: z
    .enum(['daily', 'weekly', 'biweekly'], {
      errorMap: () => ({ message: '配達頻度を選択してください' })
    })
})

export type QuantityChangeData = z.infer<typeof quantityChangeSchema>

// 複数商品の数量変更スキーマ
export const multipleQuantityChangeSchema = z.object({
  orders: z
    .array(quantityChangeSchema)
    .min(1, '少なくとも1つの商品を選択してください')
})

export type MultipleQuantityChangeData = z.infer<typeof multipleQuantityChangeSchema>

// お休み設定スキーマ
export const holidaySchema = z.object({
  startDate: z
    .date()
    .refine((date) => {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return date >= today
    }, {
      message: '開始日は今日以降の日付を選択してください'
    }),
  endDate: z
    .date(),
  reason: z
    .string()
    .max(200, '理由は200文字以内で入力してください')
    .optional()
}).refine((data) => data.endDate > data.startDate, {
  message: '終了日は開始日より後の日付を選択してください',
  path: ['endDate']
}).refine((data) => {
  const diffTime = Math.abs(data.endDate.getTime() - data.startDate.getTime())
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays <= 365
}, {
  message: 'お休み期間は1年以内で設定してください',
  path: ['endDate']
})

export type HolidayData = z.infer<typeof holidaySchema>