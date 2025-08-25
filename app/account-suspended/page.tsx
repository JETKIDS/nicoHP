import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function AccountSuspendedPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">牛乳屋さん</h1>
          <p className="mt-2 text-sm text-gray-600">
            顧客ポータルサイト
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="text-center space-y-6">
            {/* アイコン */}
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
              <svg 
                className="h-6 w-6 text-red-600" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth="2" 
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" 
                />
              </svg>
            </div>

            {/* タイトル */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                アカウントが停止されています
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                お客様のアカウントは現在停止されており、<br />
                サービスをご利用いただけません。
              </p>
            </div>

            {/* 説明 */}
            <div className="bg-gray-50 rounded-md p-4">
              <p className="text-sm text-gray-700">
                アカウントの停止理由や復旧方法については、<br />
                お電話またはメールにてお問い合わせください。
              </p>
            </div>

            {/* お問い合わせ情報 */}
            <div className="space-y-3">
              <div>
                <h3 className="text-sm font-medium text-gray-900">お問い合わせ先</h3>
                <div className="mt-1 space-y-1">
                  <p className="text-sm text-gray-600">
                    電話: 03-1234-5678
                  </p>
                  <p className="text-sm text-gray-600">
                    メール: support@dairy-portal.com
                  </p>
                  <p className="text-sm text-gray-600">
                    受付時間: 平日 9:00-17:00
                  </p>
                </div>
              </div>
            </div>

            {/* アクション */}
            <div className="space-y-3">
              <Link href="/login">
                <Button variant="outline" className="w-full">
                  ログインページに戻る
                </Button>
              </Link>
              
              <Link href="/">
                <Button variant="ghost" className="w-full">
                  トップページに戻る
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}