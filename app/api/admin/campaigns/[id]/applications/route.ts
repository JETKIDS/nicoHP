import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { successResponse, errorResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-response'

// 管理者権限チェック
async function checkAdminPermission() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return false
  }
  return true
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 管理者権限チェック
    if (!(await checkAdminPermission())) {
      return errorResponse('管理者権限が必要です', 403)
    }

    // キャンペーンの存在確認
    const campaign = await db.campaign.findUnique({
      where: { id: params.id }
    })

    if (!campaign) {
      return notFoundResponse('キャンペーンが見つかりません')
    }

    // 申し込み者リストを取得
    const applications = await db.campaignApplication.findMany({
      where: {
        campaignId: params.id
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            address: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    const applicationsWithUserInfo = applications.map(app => ({
      id: app.id,
      appliedAt: app.createdAt,
      user: app.user
    }))

    return successResponse({
      campaign: {
        id: campaign.id,
        title: campaign.title,
        description: campaign.description,
        startDate: campaign.startDate,
        endDate: campaign.endDate,
        maxParticipants: campaign.maxParticipants
      },
      applications: applicationsWithUserInfo,
      totalApplications: applications.length
    })
  } catch (error) {
    console.error('Campaign applications fetch error:', error)
    return serverErrorResponse()
  }
}