import { z } from 'zod'

// キャンペーン申し込みスキーマ
export const campaignApplicationSchema = z.object({
  campaignId: z
    .string()
    .min(1, 'キャンペーンIDが必要です'),
  applicationData: z
    .record(z.string(), z.union([
      z.string(),
      z.array(z.string()),
      z.number(),
      z.boolean()
    ]))
    .optional()
    .default({})
})

export type CampaignApplicationData = z.infer<typeof campaignApplicationSchema>

// キャンペーン作成スキーマ（管理者用）
export const campaignCreateSchema = z.object({
  title: z
    .string()
    .min(1, 'タイトルを入力してください')
    .max(100, 'タイトルは100文字以内で入力してください'),
  description: z
    .string()
    .min(1, '説明を入力してください')
    .max(1000, '説明は1000文字以内で入力してください'),
  startDate: z
    .date()
    .refine((date) => date >= new Date(), {
      message: '開始日は今日以降の日付を選択してください'
    }),
  endDate: z
    .date(),
  maxParticipants: z
    .number()
    .int('参加者数は整数で入力してください')
    .min(1, '最大参加者数は1人以上で設定してください')
    .max(10000, '最大参加者数は10000人以下で設定してください')
    .optional()
}).refine((data) => data.endDate > data.startDate, {
  message: '終了日は開始日より後の日付を選択してください',
  path: ['endDate']
})

export type CampaignCreateData = z.infer<typeof campaignCreateSchema>