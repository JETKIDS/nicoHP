import Link from 'next/link'
import { MainLayout } from '@/components/layout/main-layout'

export default function Home() {
  return (
    <MainLayout>
      {/* ヒーローセクション */}
      <section className="bg-gradient-to-r from-blue-50 to-blue-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              新鮮な牛乳を
              <span className="text-blue-600">毎日お届け</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              地域密着型の牛乳配達サービス。新鮮で安全な牛乳を、
              お客様のライフスタイルに合わせてお届けします。
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/apply"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors"
              >
                新規申し込み
              </Link>
              <Link
                href="/about"
                className="bg-white hover:bg-gray-50 text-blue-600 font-bold py-3 px-8 rounded-lg text-lg border-2 border-blue-600 transition-colors"
              >
                サービス詳細
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 特徴セクション */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              選ばれる理由
            </h2>
            <p className="text-xl text-gray-600">
              お客様に愛され続ける3つの特徴
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🥛</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">新鮮な品質</h3>
              <p className="text-gray-600">
                毎日搾りたての新鮮な牛乳を、厳格な品質管理のもとでお届けします。
              </p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🚚</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">便利な配達</h3>
              <p className="text-gray-600">
                お客様のご都合に合わせて、定期的に玄関先までお届けします。
              </p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">💻</span>
              </div>
              <h3 className="text-xl font-semibold mb-2">簡単管理</h3>
              <p className="text-gray-600">
                オンラインで数量変更やお休み手続きが簡単にできます。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTAセクション */}
      <section className="bg-blue-600 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            今すぐ始めませんか？
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            健康的な毎日を、新鮮な牛乳と共に。
          </p>
          <Link
            href="/apply"
            className="bg-white hover:bg-gray-100 text-blue-600 font-bold py-3 px-8 rounded-lg text-lg transition-colors inline-block"
          >
            無料で申し込む
          </Link>
        </div>
      </section>
    </MainLayout>
  )
}