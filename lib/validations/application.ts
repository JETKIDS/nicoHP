import { z } from 'zod'

// 新規申し込みスキーマ
export const applicationSchema = z.object({
  // 個人情報
  name: z
    .string()
    .min(1, 'お名前を入力してください')
    .min(2, 'お名前は2文字以上で入力してください')
    .max(50, 'お名前は50文字以内で入力してください'),
  email: z
    .string()
    .min(1, 'メールアドレスを入力してください')
    .email('正しいメールアドレス形式で入力してください'),
  phone: z
    .string()
    .min(1, '電話番号を入力してください')
    .regex(/^[0-9-]+$/, '電話番号は数字とハイフンのみで入力してください')
    .min(10, '電話番号は10文字以上で入力してください')
    .max(15, '電話番号は15文字以内で入力してください'),
  address: z
    .string()
    .min(1, '住所を入力してください')
    .min(10, '住所は10文字以上で入力してください')
    .max(200, '住所は200文字以内で入力してください'),
  
  // 商品選択
  products: z
    .array(z.object({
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
    }))
    .min(1, '少なくとも1つの商品を選択してください'),
  
  // 配達希望日
  preferredDeliveryDay: z
    .enum(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'], {
      errorMap: () => ({ message: '配達希望日を選択してください' })
    })
    .optional(),
  
  // 備考
  notes: z
    .string()
    .max(500, '備考は500文字以内で入力してください')
    .optional(),
  
  // 利用規約同意
  agreeToTerms: z
    .boolean()
    .refine((val) => val === true, '利用規約に同意してください'),
  
  // プライバシーポリシー同意
  agreeToPrivacy: z
    .boolean()
    .refine((val) => val === true, 'プライバシーポリシーに同意してください')
})

export type ApplicationData = z.infer<typeof applicationSchema>

// 申し込み承認・却下スキーマ（管理者用）
export const applicationStatusUpdateSchema = z.object({
  status: z
    .enum(['approved', 'rejected'], {
      errorMap: () => ({ message: 'ステータスを選択してください' })
    }),
  notes: z
    .string()
    .max(500, '備考は500文字以内で入力してください')
    .optional()
})

export type ApplicationStatusUpdateData = z.infer<typeof applicationStatusUpdateSchema>