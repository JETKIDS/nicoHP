import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from './auth'
import { db } from './db'

// レート制限用のメモリストア（本番環境ではRedisなどを使用）
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

// レート制限チェック
export function checkRateLimit(
  identifier: string, 
  maxRequests: number = 10, 
  windowMs: number = 60000 // 1分
): { allowed: boolean; remaining: number; resetTime: number } {
  const now = Date.now()
  const key = identifier
  
  const current = rateLimitStore.get(key)
  
  if (!current || now > current.resetTime) {
    // 新しいウィンドウまたは期限切れ
    const resetTime = now + windowMs
    rateLimitStore.set(key, { count: 1, resetTime })
    return { allowed: true, remaining: maxRequests - 1, resetTime }
  }
  
  if (current.count >= maxRequests) {
    // 制限に達している
    return { allowed: false, remaining: 0, resetTime: current.resetTime }
  }
  
  // カウントを増加
  current.count++
  rateLimitStore.set(key, current)
  
  return { 
    allowed: true, 
    remaining: maxRequests - current.count, 
    resetTime: current.resetTime 
  }
}

// IPアドレス取得
export function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const realIP = request.headers.get('x-real-ip')
  
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  
  if (realIP) {
    return realIP
  }
  
  return request.ip || 'unknown'
}

// ユーザーエージェント取得
export function getUserAgent(request: NextRequest): string {
  return request.headers.get('user-agent') || 'unknown'
}

// セッション検証
export async function validateSession(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return { valid: false, user: null, error: 'セッションが無効です' }
    }
    
    // データベースでユーザーの状態を確認
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true
      }
    })
    
    if (!user) {
      return { valid: false, user: null, error: 'ユーザーが見つかりません' }
    }
    
    if (!user.isActive) {
      return { valid: false, user: null, error: 'アカウントが停止されています' }
    }
    
    return { valid: true, user, error: null }
  } catch (error) {
    console.error('Session validation error:', error)
    return { valid: false, user: null, error: 'セッション検証エラー' }
  }
}

// 管理者権限チェック
export async function requireAdminSession(request: NextRequest) {
  const sessionResult = await validateSession(request)
  
  if (!sessionResult.valid || !sessionResult.user) {
    return { valid: false, user: null, error: sessionResult.error }
  }
  
  if (sessionResult.user.role !== 'ADMIN') {
    return { valid: false, user: null, error: '管理者権限が必要です' }
  }
  
  return { valid: true, user: sessionResult.user, error: null }
}

// セキュリティログ記録
export async function logSecurityEvent(
  event: string,
  details: {
    userId?: string
    ip?: string
    userAgent?: string
    success: boolean
    error?: string
    metadata?: Record<string, any>
  }
) {
  try {
    console.log('Security Event:', {
      timestamp: new Date().toISOString(),
      event,
      ...details
    })
    
    // 本番環境では専用のログシステムに送信
    // await sendToSecurityLog({ event, ...details })
  } catch (error) {
    console.error('Failed to log security event:', error)
  }
}

// 入力サニタイゼーション
export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '') // HTMLタグの除去
    .replace(/javascript:/gi, '') // JavaScriptプロトコルの除去
    .replace(/on\w+=/gi, '') // イベントハンドラーの除去
    .trim()
}

// SQLインジェクション対策（Prismaを使用しているため基本的には不要だが、念のため）
export function validateSQLInput(input: string): boolean {
  const sqlPatterns = [
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION)\b)/i,
    /(--|\/\*|\*\/|;)/,
    /(\b(OR|AND)\b.*=.*)/i
  ]
  
  return !sqlPatterns.some(pattern => pattern.test(input))
}

// XSS対策
export function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

// CSRF トークン生成（Next.jsのCSRF保護と併用）
export function generateCSRFToken(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

// パスワード強度チェック（追加の検証）
export function validatePasswordStrength(password: string): {
  isValid: boolean
  score: number
  feedback: string[]
} {
  const feedback: string[] = []
  let score = 0
  
  if (password.length >= 8) score += 1
  else feedback.push('8文字以上にしてください')
  
  if (/[a-z]/.test(password)) score += 1
  else feedback.push('小文字を含めてください')
  
  if (/[A-Z]/.test(password)) score += 1
  else feedback.push('大文字を含めてください')
  
  if (/\d/.test(password)) score += 1
  else feedback.push('数字を含めてください')
  
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1
  else feedback.push('特殊文字を含めてください')
  
  // 一般的なパスワードのチェック
  const commonPasswords = ['password', '123456', 'qwerty', 'abc123']
  if (commonPasswords.some(common => password.toLowerCase().includes(common))) {
    score -= 2
    feedback.push('一般的すぎるパスワードです')
  }
  
  return {
    isValid: score >= 4,
    score: Math.max(0, score),
    feedback
  }
}