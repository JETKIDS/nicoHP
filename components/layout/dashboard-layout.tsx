'use client'

import { ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Header } from './header'
import { Footer } from './footer'
import { useAuth } from '@/hooks/use-auth'

interface DashboardLayoutProps {
  children: ReactNode
}

const customerNavItems = [
  { href: '/dashboard', label: 'ダッシュボード', icon: '🏠' },
  { href: '/surveys', label: 'アンケート', icon: '📝' },
  { href: '/campaigns', label: 'キャンペーン', icon: '🎉' },
  { href: '/quantity', label: '数量変更', icon: '📦' },
  { href: '/holidays', label: 'お休み手続き', icon: '📅' },
]

const adminNavItems = [
  { href: '/admin', label: 'ダッシュボード', icon: '⚙️' },
  { href: '/admin/surveys', label: 'アンケート管理', icon: '📊' },
  { href: '/admin/campaigns', label: 'キャンペーン管理', icon: '🎯' },
  { href: '/admin/applications', label: '申し込み管理', icon: '📋' },
  { href: '/admin/users', label: 'ユーザー管理', icon: '👥' },
]

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const pathname = usePathname()
  const { isAdmin } = useAuth()
  
  const navItems = isAdmin ? adminNavItems : customerNavItems

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <div className="flex-1 flex">
        {/* サイドバー */}
        <aside className="w-64 bg-gray-50 border-r border-gray-200 hidden lg:block">
          <nav className="mt-8 px-4">
            <ul className="space-y-2">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                        isActive
                          ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-700'
                          : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                      }`}
                    >
                      <span className="mr-3 text-lg">{item.icon}</span>
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        </aside>

        {/* モバイル用ナビゲーション */}
        <div className="lg:hidden bg-gray-50 border-b border-gray-200">
          <nav className="px-4 py-2">
            <div className="flex space-x-4 overflow-x-auto">
              {navItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center px-3 py-2 text-sm font-medium rounded-md whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span className="mr-2">{item.icon}</span>
                    {item.label}
                  </Link>
                )
              })}
            </div>
          </nav>
        </div>

        {/* メインコンテンツ */}
        <main className="flex-1 overflow-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {children}
          </div>
        </main>
      </div>
      
      <Footer />
    </div>
  )
}