import { z } from 'zod'

// パスワード強度チェック関数
const passwordStrengthCheck = (password: string) => {
  const hasUpperCase = /[A-Z]/.test(password)
  const hasLowerCase = /[a-z]/.test(password)
  const hasNumbers = /\d/.test(password)
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password)
  
  return {
    hasUpperCase,
    hasLowerCase,
    hasNumbers,
    hasSpecialChar,
    isStrong: hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar
  }
}

// ログインスキーマ
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'メールアドレスを入力してください')
    .email('正しいメールアドレス形式で入力してください'),
  password: z
    .string()
    .min(1, 'パスワードを入力してください')
})

export type LoginFormData = z.infer<typeof loginSchema>

// 新規登録スキーマ
export const registerSchema = z.object({
  name: z
    .string()
    .min(1, 'お名前を入力してください')
    .min(2, 'お名前は2文字以上で入力してください')
    .max(50, 'お名前は50文字以内で入力してください'),
  email: z
    .string()
    .min(1, 'メールアドレスを入力してください')
    .email('正しいメールアドレス形式で入力してください'),
  password: z
    .string()
    .min(8, 'パスワードは8文字以上で入力してください')
    .max(100, 'パスワードは100文字以内で入力してください')
    .refine((password) => {
      const strength = passwordStrengthCheck(password)
      return strength.hasUpperCase
    }, '大文字を含めてください')
    .refine((password) => {
      const strength = passwordStrengthCheck(password)
      return strength.hasLowerCase
    }, '小文字を含めてください')
    .refine((password) => {
      const strength = passwordStrengthCheck(password)
      return strength.hasNumbers
    }, '数字を含めてください')
    .refine((password) => {
      const strength = passwordStrengthCheck(password)
      return strength.hasSpecialChar
    }, '特殊文字(!@#$%^&*など)を含めてください'),
  confirmPassword: z
    .string()
    .min(1, 'パスワード確認を入力してください'),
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
  agreeToTerms: z
    .boolean()
    .refine((val) => val === true, '利用規約に同意してください')
}).refine((data) => data.password === data.confirmPassword, {
  message: 'パスワードが一致しません',
  path: ['confirmPassword']
})

export type RegisterFormData = z.infer<typeof registerSchema>

// パスワードリセット要求スキーマ
export const passwordResetRequestSchema = z.object({
  email: z
    .string()
    .min(1, 'メールアドレスを入力してください')
    .email('正しいメールアドレス形式で入力してください')
})

export type PasswordResetRequestData = z.infer<typeof passwordResetRequestSchema>

// パスワードリセットスキーマ
export const passwordResetSchema = z.object({
  token: z
    .string()
    .min(1, 'リセットトークンが必要です'),
  password: z
    .string()
    .min(8, 'パスワードは8文字以上で入力してください')
    .max(100, 'パスワードは100文字以内で入力してください')
    .refine((password) => {
      const strength = passwordStrengthCheck(password)
      return strength.hasUpperCase
    }, '大文字を含めてください')
    .refine((password) => {
      const strength = passwordStrengthCheck(password)
      return strength.hasLowerCase
    }, '小文字を含めてください')
    .refine((password) => {
      const strength = passwordStrengthCheck(password)
      return strength.hasNumbers
    }, '数字を含めてください')
    .refine((password) => {
      const strength = passwordStrengthCheck(password)
      return strength.hasSpecialChar
    }, '特殊文字(!@#$%^&*など)を含めてください'),
  confirmPassword: z
    .string()
    .min(1, 'パスワード確認を入力してください')
}).refine((data) => data.password === data.confirmPassword, {
  message: 'パスワードが一致しません',
  path: ['confirmPassword']
})

export type PasswordResetData = z.infer<typeof passwordResetSchema>

// プロフィール更新スキーマ
export const profileUpdateSchema = z.object({
  name: z
    .string()
    .min(1, 'お名前を入力してください')
    .min(2, 'お名前は2文字以上で入力してください')
    .max(50, 'お名前は50文字以内で入力してください'),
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
    .max(200, '住所は200文字以内で入力してください')
})

export type ProfileUpdateData = z.infer<typeof profileUpdateSchema>

// パスワード変更スキーマ
export const passwordChangeSchema = z.object({
  currentPassword: z
    .string()
    .min(1, '現在のパスワードを入力してください'),
  newPassword: z
    .string()
    .min(8, '新しいパスワードは8文字以上で入力してください')
    .max(100, '新しいパスワードは100文字以内で入力してください')
    .refine((password) => {
      const strength = passwordStrengthCheck(password)
      return strength.hasUpperCase
    }, '大文字を含めてください')
    .refine((password) => {
      const strength = passwordStrengthCheck(password)
      return strength.hasLowerCase
    }, '小文字を含めてください')
    .refine((password) => {
      const strength = passwordStrengthCheck(password)
      return strength.hasNumbers
    }, '数字を含めてください')
    .refine((password) => {
      const strength = passwordStrengthCheck(password)
      return strength.hasSpecialChar
    }, '特殊文字(!@#$%^&*など)を含めてください'),
  confirmNewPassword: z
    .string()
    .min(1, '新しいパスワード確認を入力してください')
}).refine((data) => data.newPassword === data.confirmNewPassword, {
  message: '新しいパスワードが一致しません',
  path: ['confirmNewPassword']
}).refine((data) => data.currentPassword !== data.newPassword, {
  message: '現在のパスワードと同じパスワードは使用できません',
  path: ['newPassword']
})

export type PasswordChangeData = z.infer<typeof passwordChangeSchema>

// パスワード強度チェック用ヘルパー関数をエクスポート
export { passwordStrengthCheck }