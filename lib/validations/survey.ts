import { z } from 'zod'

// アンケート回答スキーマ
export const surveyResponseSchema = z.object({
  surveyId: z
    .string()
    .min(1, 'アンケートIDが必要です'),
  responses: z
    .record(z.string(), z.union([
      z.string(),
      z.array(z.string()),
      z.number()
    ]))
    .refine((responses) => Object.keys(responses).length > 0, {
      message: '少なくとも1つの質問に回答してください'
    })
})

export type SurveyResponseData = z.infer<typeof surveyResponseSchema>

// アンケート作成スキーマ（管理者用）
export const surveyCreateSchema = z.object({
  title: z
    .string()
    .min(1, 'タイトルを入力してください')
    .max(100, 'タイトルは100文字以内で入力してください'),
  description: z
    .string()
    .min(1, '説明を入力してください')
    .max(500, '説明は500文字以内で入力してください'),
  startDate: z
    .date()
    .refine((date) => date >= new Date(), {
      message: '開始日は今日以降の日付を選択してください'
    }),
  endDate: z
    .date(),
  questions: z
    .array(z.object({
      question: z
        .string()
        .min(1, '質問を入力してください')
        .max(200, '質問は200文字以内で入力してください'),
      type: z
        .enum(['text', 'radio', 'checkbox', 'rating'], {
          errorMap: () => ({ message: '質問タイプを選択してください' })
        }),
      options: z
        .array(z.string())
        .optional(),
      required: z
        .boolean()
        .default(false)
    }))
    .min(1, '少なくとも1つの質問を追加してください')
}).refine((data) => data.endDate > data.startDate, {
  message: '終了日は開始日より後の日付を選択してください',
  path: ['endDate']
})

export type SurveyCreateData = z.infer<typeof surveyCreateSchema>