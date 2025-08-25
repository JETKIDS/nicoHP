import { NextResponse } from 'next/server'

// 成功レスポンス
export function successResponse<T>(
  data: T,
  message?: string,
  status: number = 200
) {
  return NextResponse.json(
    {
      success: true,
      message,
      data
    },
    { status }
  )
}

// エラーレスポンス
export function errorResponse(
  code: string,
  message: string,
  status: number = 400,
  details?: any
) {
  return NextResponse.json(
    {
      success: false,
      error: {
        code,
        message,
        details
      }
    },
    { status }
  )
}

// バリデーションエラーレスポンス
export function validationErrorResponse(errors: any) {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: '入力データが正しくありません',
        details: errors
      }
    },
    { status: 400 }
  )
}

// 認証エラーレスポンス
export function unauthorizedResponse(message: string = '認証が必要です') {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message
      }
    },
    { status: 401 }
  )
}

// 権限エラーレスポンス
export function forbiddenResponse(message: string = 'アクセス権限がありません') {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: 'FORBIDDEN',
        message
      }
    },
    { status: 403 }
  )
}

// 見つからないエラーレスポンス
export function notFoundResponse(message: string = 'リソースが見つかりません') {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: 'NOT_FOUND',
        message
      }
    },
    { status: 404 }
  )
}

// レート制限エラーレスポンス
export function rateLimitResponse(
  message: string = 'リクエスト制限に達しました',
  retryAfter?: number
) {
  const response = NextResponse.json(
    {
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message
      }
    },
    { status: 429 }
  )
  
  if (retryAfter) {
    response.headers.set('Retry-After', retryAfter.toString())
  }
  
  return response
}

// サーバーエラーレスポンス
export function serverErrorResponse(
  message: string = 'サーバーエラーが発生しました',
  details?: any
) {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message,
        details: process.env.NODE_ENV === 'development' ? details : undefined
      }
    },
    { status: 500 }
  )
}

// ページネーション付きレスポンス
export function paginatedResponse<T>(
  data: T[],
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  },
  message?: string
) {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
      pagination
    },
    { status: 200 }
  )
}

// レスポンスヘッダーにセキュリティヘッダーを追加
export function addSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  
  return response
}