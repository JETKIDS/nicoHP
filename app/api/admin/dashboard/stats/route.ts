import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAdminSession } from '@/lib/security'
import { successResponse, errorResponse, serverErrorResponse } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    // 管理者権限チェック
    const sessionResult = await requireAdminSession(request)
    if (!sessionResult.valid) {
      return errorResponse('FORBIDDEN', sessionResult.error || '管理者権限が必要です', 403)
    }

    // 並列で統計データを取得
    const [
      surveyStats,
      campaignStats,
      applicationStats,
      userStats
    ] = await Promise.all([
      // アンケート統計
      Promise.all([
        db.survey.count(),
        db.survey.count({ where: { isActive: true } }),
        db.surveyResponse.count()
      ]),
      // キャンペーン統計
      Promise.all([
        db.campaign.count(),
        db.campaign.count({ where: { isActive: true } }),
        db.campaignApplication.count()
      ]),
      // 申し込み統計
      Promise.all([
        db.application.count(),
        db.application.count({ where: { status: 'PENDING' } }),
        db.application.count({ where: { status: 'APPROVED' } }),
        db.application.count({ where: { status: 'REJECTED' } })
      ]),
      // ユーザー統計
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

    const stats = {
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

    return successResponse(
      stats,
      '管理者ダッシュボード統計を取得しました'
    )

  } catch (error) {
    console.error('Admin dashboard stats API error:', error)
    return serverErrorResponse('統計データの取得中にエラーが発生しました')
  }
}