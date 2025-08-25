import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { successResponse, errorResponse, serverErrorResponse } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    // セッション検証
    const session = await getServerSession(authOptions)
    if (!session) {
      return errorResponse('認証が必要です', 401)
    }

    // 実施中のキャンペーンを取得
    const now = new Date()
    const campaigns = await db.campaign.findMany({
      where: {
        isActive: true,
        startDate: {
          lte: now
        },
        endDate: {
          gte: now
        }
      },
      include: {
        _count: {
          select: {
            applications: true
          }
        }
      },
      orderBy: {
        startDate: 'desc'
      }
    })

    // 参加状況を含めたデータを返す
    const campaignsWithStatus = campaigns.map(campaign => ({
      ...campaign,
      participantCount: campaign._count.applications,
      isParticipating: false // 後で実装
    }))

    return successResponse(campaignsWithStatus)
  } catch (error) {
    console.error('Campaigns fetch error:', error)
    return serverErrorResponse()
  }
}