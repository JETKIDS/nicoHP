import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const isAuth = !!token
    const pathname = req.nextUrl.pathname
    
    // ルートパターンの定義
    const isAuthPage = pathname.startsWith('/login') || 
                      pathname.startsWith('/register') ||
                      pathname.startsWith('/reset-password')
    
    const isAdminPage = pathname.startsWith('/admin')
    
    const isProtectedPage = pathname.startsWith('/dashboard') ||
                           pathname.startsWith('/surveys') ||
                           pathname.startsWith('/campaigns') ||
                           pathname.startsWith('/quantity') ||
                           pathname.startsWith('/holidays') ||
                           pathname.startsWith('/profile')
    
    const isApiRoute = pathname.startsWith('/api')
    
    // セキュリティヘッダーの追加
    const response = NextResponse.next()
    response.headers.set('X-Frame-Options', 'DENY')
    response.headers.set('X-Content-Type-Options', 'nosniff')
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
    response.headers.set('X-XSS-Protection', '1; mode=block')

    // 認証ページへのアクセス制御
    if (isAuthPage) {
      if (isAuth) {
        // 既にログイン済みの場合はダッシュボードにリダイレクト
        return NextResponse.redirect(new URL('/dashboard', req.url))
      }
      return response
    }

    // API ルートの認証チェック
    if (isApiRoute) {
      // 認証が必要なAPIルート
      const protectedApiRoutes = [
        '/api/surveys',
        '/api/campaigns',
        '/api/orders',
        '/api/customers',
        '/api/admin'
      ]
      
      const isProtectedApi = protectedApiRoutes.some(route => 
        pathname.startsWith(route)
      )
      
      if (isProtectedApi && !isAuth) {
        return NextResponse.json(
          { error: { code: 'UNAUTHORIZED', message: '認証が必要です' } },
          { status: 401 }
        )
      }
      
      // 管理者APIの権限チェック
      if (pathname.startsWith('/api/admin')) {
        if (!isAuth) {
          return NextResponse.json(
            { error: { code: 'UNAUTHORIZED', message: '認証が必要です' } },
            { status: 401 }
          )
        }
        if (token?.role !== 'ADMIN') {
          return NextResponse.json(
            { error: { code: 'FORBIDDEN', message: '管理者権限が必要です' } },
            { status: 403 }
          )
        }
      }
      
      return response
    }

    // 管理者ページへのアクセス制御
    if (isAdminPage) {
      if (!isAuth) {
        const loginUrl = new URL('/login', req.url)
        loginUrl.searchParams.set('callbackUrl', pathname)
        return NextResponse.redirect(loginUrl)
      }
      
      if (token?.role !== 'ADMIN') {
        return NextResponse.redirect(new URL('/dashboard', req.url))
      }
      
      return response
    }

    // 保護されたページへのアクセス制御
    if (isProtectedPage) {
      if (!isAuth) {
        const loginUrl = new URL('/login', req.url)
        loginUrl.searchParams.set('callbackUrl', pathname)
        return NextResponse.redirect(loginUrl)
      }
      
      // アクティブでないユーザーのアクセス制限
      if (token?.isActive === false) {
        return NextResponse.redirect(new URL('/account-suspended', req.url))
      }
      
      return response
    }

    return response
  },
  {
    callbacks: {
      authorized: () => true, // ミドルウェア内で認証チェックを行うため常にtrue
    },
  }
)

export const config = {
  matcher: [
    // 認証ページ
    '/login',
    '/register',
    '/reset-password/:path*',
    
    // 保護されたページ
    '/dashboard/:path*',
    '/surveys/:path*',
    '/campaigns/:path*',
    '/quantity/:path*',
    '/holidays/:path*',
    '/profile/:path*',
    
    // 管理者ページ
    '/admin/:path*',
    
    // 保護されたAPIルート
    '/api/surveys/:path*',
    '/api/campaigns/:path*',
    '/api/orders/:path*',
    '/api/customers/:path*',
    '/api/admin/:path*'
  ]
}