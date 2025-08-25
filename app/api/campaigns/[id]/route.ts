import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { successResponse, errorResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-response'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // セッション検証
    const session = await getServerSession(authOptions)
    if (!session) {
      return errorResponse('認証が必要です', 401)
    }

    const campaign = await db.campaign.findUnique({
      where: {
        id: params.id
      },
      include: {
        _count: {
          select: {
            applications: true
          }
        }
      }
    })

    if (!campaign) {
      return notFoundResponse('キャンペーンが見つかりません')
    }

    // ユーザーの参加状況をチェック
    const userApplication = await db.campaignApplication.findUnique({
      where: {
        campaignId_userId: {
          campaignId: params.id,
          userId: session.user.id
        }
      }
    })

    const campaignWithStatus = {
      ...campaign,
      participantCount: campaign._count.applications,
      isParticipating: !!userApplication,
      canApply: campaign.isActive && 
                new Date() >= campaign.startDate && 
                new Date() <= campaign.endDate &&
                (!campaign.maxParticipants || campaign._count.applications < campaign.maxParticipants) &&
                !userApplication
    }

    return successResponse(campaignWithStatus)
  } catch (error) {
    console.error('Campaign fetch error:', error)
    return serverErrorResponse()
  }
}