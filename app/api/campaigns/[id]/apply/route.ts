import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { successResponse, errorResponse, notFoundResponse, validationErrorResponse, serverErrorResponse } from '@/lib/api-response'
import { sendCampaignApplicationEmail } from '@/lib/email'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // セッション検証
    const session = await getServerSession(authOptions)
    if (!session) {
      return errorResponse('認証が必要です', 401)
    }

    // キャンペーンの存在確認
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

    // キャンペーンの有効性チェック
    const now = new Date()
    if (!campaign.isActive || now < campaign.startDate || now > campaign.endDate) {
      return validationErrorResponse('このキャンペーンは現在申し込みできません')
    }

    // 参加者数制限チェック
    if (campaign.maxParticipants && campaign._count.applications >= campaign.maxParticipants) {
      return validationErrorResponse('申し込み人数が上限に達しています')
    }

    // 重複申し込みチェック
    const existingApplication = await db.campaignApplication.findUnique({
      where: {
        campaignId_userId: {
          campaignId: params.id,
          userId: session.user.id
        }
      }
    })

    if (existingApplication) {
      return validationErrorResponse('既に申し込み済みです')
    }

    // 申し込み処理
    const application = await db.campaignApplication.create({
      data: {
        campaignId: params.id,
        userId: session.user.id
      },
      include: {
        campaign: true,
        user: true
      }
    })

    // 確認メール送信
    try {
      await sendCampaignApplicationEmail(
        application.user.email,
        application.user.name,
        application.campaign.title
      )
    } catch (emailError) {
      console.error('Campaign application email error:', emailError)
      // メール送信エラーは処理を止めない
    }

    // LINE通知送信（非同期、エラーは無視）
    try {
      await fetch('/api/line/send-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: session.user.id,
          type: 'campaign',
          details: `キャンペーン名: ${application.campaign.title}\n申し込み日: ${application.createdAt.toLocaleDateString('ja-JP')}`
        })
      })
    } catch (lineError) {
      console.error('LINE notification error:', lineError)
      // LINE通知エラーは処理を止めない
    }

    return successResponse({
      message: 'キャンペーンに申し込みました',
      application: {
        id: application.id,
        campaignTitle: application.campaign.title,
        appliedAt: application.createdAt
      }
    })
  } catch (error) {
    console.error('Campaign application error:', error)
    return serverErrorResponse()
  }
}