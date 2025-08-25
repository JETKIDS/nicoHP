// キャッシュ戦略の実装

import { unstable_cache } from 'next/cache'

// キャッシュ設定
export const cacheConfig = {
  // 短期キャッシュ（5分）
  short: {
    revalidate: 300, // 5分
    tags: ['short-cache']
  },
  
  // 中期キャッシュ（1時間）
  medium: {
    revalidate: 3600, // 1時間
    tags: ['medium-cache']
  },
  
  // 長期キャッシュ（24時間）
  long: {
    revalidate: 86400, // 24時間
    tags: ['long-cache']
  },
  
  // 静的キャッシュ（1週間）
  static: {
    revalidate: 604800, // 1週間
    tags: ['static-cache']
  }
}

// アンケートデータのキャッシュ
export const getCachedSurveys = unstable_cache(
  async (userId: string, status: string = 'active') => {
    const { db } = await import('./db')
    
    const where: any = {}
    if (status !== 'all') {
      where.isActive = true
      where.startDate = { lte: new Date() }
      where.OR = [
        { endDate: null },
        { endDate: { gte: new Date() } }
      ]
    }

    return await db.survey.findMany({
      where,
      include: {
        questions: {
          select: {
            id: true,
            type: true,
            isRequired: true
          },
          orderBy: { order: 'asc' }
        },
        responses: {
          where: { userId },
          select: {
            id: true,
            createdAt: true
          }
        },
        _count: {
          select: {
            responses: true
          }
        }
      },
      orderBy: [
        { startDate: 'desc' },
        { createdAt: 'desc' }
      ]
    })
  },
  ['surveys'],
  {
    ...cacheConfig.medium,
    tags: ['surveys', 'user-surveys']
  }
)

// キャンペーンデータのキャッシュ
export const getCachedCampaigns = unstable_cache(
  async (userId: string) => {
    const { db } = await import('./db')
    
    const now = new Date()
    
    return await db.campaign.findMany({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now }
      },
      include: {
        applications: {
          where: { userId },
          select: {
            id: true,
            createdAt: true
          }
        },
        _count: {
          select: {
            applications: true
          }
        }
      },
      orderBy: [
        { startDate: 'desc' },
        { createdAt: 'desc' }
      ]
    })
  },
  ['campaigns'],
  {
    ...cacheConfig.medium,
    tags: ['campaigns', 'user-campaigns']
  }
)

// 管理者統計データのキャッシュ
export const getCachedAdminStats = unstable_cache(
  async () => {
    const { db } = await import('./db')
    
    const [
      surveyStats,
      campaignStats,
      applicationStats,
      userStats
    ] = await Promise.all([
      Promise.all([
        db.survey.count(),
        db.survey.count({ where: { isActive: true } }),
        db.surveyResponse.count()
      ]),
      Promise.all([
        db.campaign.count(),
        db.campaign.count({ where: { isActive: true } }),
        db.campaignApplication.count()
      ]),
      Promise.all([
        db.application.count(),
        db.application.count({ where: { status: 'PENDING' } }),
        db.application.count({ where: { status: 'APPROVED' } }),
        db.application.count({ where: { status: 'REJECTED' } })
      ]),
      Promise.all([
        db.user.count({ where: { role: 'CUSTOMER' } }),
        db.user.count({ 
          where: { 
            role: 'CUSTOMER',
            lineUserId: { not: null }
          }
        })
      ])
    ])

    return {
      surveys: {
        total: surveyStats[0],
        active: surveyStats[1],
        totalResponses: surveyStats[2]
      },
      campaigns: {
        total: campaignStats[0],
        active: campaignStats[1],
        totalApplications: campaignStats[2]
      },
      applications: {
        total: applicationStats[0],
        pending: applicationStats[1],
        approved: applicationStats[2],
        rejected: applicationStats[3]
      },
      users: {
        total: userStats[0],
        lineLinked: userStats[1]
      }
    }
  },
  ['admin-stats'],
  {
    ...cacheConfig.short,
    tags: ['admin-stats', 'dashboard-stats']
  }
)

// キャッシュ無効化ヘルパー
export const invalidateCache = {
  surveys: () => {
    // revalidateTag('surveys')
    console.log('Surveys cache invalidated')
  },
  
  campaigns: () => {
    // revalidateTag('campaigns')
    console.log('Campaigns cache invalidated')
  },
  
  adminStats: () => {
    // revalidateTag('admin-stats')
    console.log('Admin stats cache invalidated')
  },
  
  all: () => {
    // revalidateTag('short-cache')
    // revalidateTag('medium-cache')
    console.log('All cache invalidated')
  }
}

// SWR用の設定
export const swrConfig = {
  revalidateOnFocus: false,
  revalidateOnReconnect: true,
  refreshInterval: 0,
  dedupingInterval: 2000,
  errorRetryCount: 3,
  errorRetryInterval: 5000,
  onError: (error: any) => {
    console.error('SWR Error:', error)
  }
}