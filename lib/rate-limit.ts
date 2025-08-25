import { NextRequest } from 'next/server'
import { getClientIP } from './security'

// レート制限設定
export interface RateLimitConfig {
  windowMs: number // 時間窓（ミリ秒）
  maxRequests: number // 最大リクエスト数
  message?: string // エラーメッセージ
  skipSuccessfulRequests?: boolean // 成功したリクエストをスキップするか
  skipFailedRequests?: boolean // 失敗したリクエストをスキップするか
}

// デフォルト設定
const DEFAULT_CONFIG: RateLimitConfig = {
  windowMs: 15 * 60 * 1000, // 15分
  maxRequests: 100, // 100リクエスト
  message: 'リクエストが多すぎます。しばらく待ってから再試行してください。',
}

// メモリストア（本番環境ではRedisを推奨）
const store = new Map<string, { count: number; resetTime: number; requests: number[] }>()

// レート制限チェック
export function checkRateLimit(
  request: NextRequest,
  config: Partial<RateLimitConfig> = {}
): {
  success: boolean
  limit: number
  remaining: number
  resetTime: number
  message?: string
} {
  const finalConfig = { ...DEFAULT_CONFIG, ...config }
  const ip = getClientIP(request)
  const now = Date.now()
  const key = `rate_limit:${ip}`

  // 既存のデータを取得
  let data = store.get(key)

  // データが存在しないか、時間窓が過ぎている場合は初期化
  if (!data || now > data.resetTime) {
    data = {
      count: 0,
      resetTime: now + finalConfig.windowMs,
      requests: []
    }
  }

  // 古いリクエストを削除（スライディングウィンドウ）
  const windowStart = now - finalConfig.windowMs
  data.requests = data.requests.filter(timestamp => timestamp > windowStart)

  // 現在のリクエストを追加
  data.requests.push(now)
  data.count = data.requests.length

  // ストアを更新
  store.set(key, data)

  const remaining = Math.max(0, finalConfig.maxRequests - data.count)
  const success = data.count <= finalConfig.maxRequests

  return {
    success,
    limit: finalConfig.maxRequests,
    remaining,
    resetTime: data.resetTime,
    message: success ? undefined : finalConfig.message
  }
}

// API用レート制限ミドルウェア
export function createRateLimitMiddleware(config?: Partial<RateLimitConfig>) {
  return (request: NextRequest) => {
    const result = checkRateLimit(request, config)
    
    if (!result.success) {
      return new Response(
        JSON.stringify({
          error: {
            code: 'RATE_LIMIT_EXCEEDED',
            message: result.message
          }
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'X-RateLimit-Limit': result.limit.toString(),
            'X-RateLimit-Remaining': result.remaining.toString(),
            'X-RateLimit-Reset': new Date(result.resetTime).toISOString(),
            'Retry-After': Math.ceil((result.resetTime - Date.now()) / 1000).toString()
          }
        }
      )
    }

    return null // 制限に引っかからない場合はnullを返す
  }
}

// 特定のエンドポイント用の設定
export const rateLimitConfigs = {
  // 認証関連（厳しい制限）
  auth: {
    windowMs: 15 * 60 * 1000, // 15分
    maxRequests: 5, // 5回まで
    message: 'ログイン試行回数が多すぎます。15分後に再試行してください。'
  },
  
  // API一般（標準的な制限）
  api: {
    windowMs: 15 * 60 * 1000, // 15分
    maxRequests: 100, // 100回まで
    message: 'APIリクエストが多すぎます。しばらく待ってから再試行してください。'
  },
  
  // 管理者API（緩い制限）
  admin: {
    windowMs: 15 * 60 * 1000, // 15分
    maxRequests: 200, // 200回まで
    message: '管理者APIリクエストが多すぎます。しばらく待ってから再試行してください。'
  },
  
  // LINE Webhook（非常に緩い制限）
  webhook: {
    windowMs: 1 * 60 * 1000, // 1分
    maxRequests: 1000, // 1000回まで
    message: 'Webhookリクエストが多すぎます。'
  }
}

// ストアのクリーンアップ（定期実行推奨）
export function cleanupRateLimitStore() {
  const now = Date.now()
  for (const [key, data] of store.entries()) {
    if (now > data.resetTime) {
      store.delete(key)
    }
  }
}

// 定期クリーンアップの開始
if (typeof window === 'undefined') {
  setInterval(cleanupRateLimitStore, 5 * 60 * 1000) // 5分ごと
}