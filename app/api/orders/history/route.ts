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

    // URLパラメータから制限数を取得
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '20')

    // ユーザーの注文履歴を取得
    const orderHistory = await db.orderHistory.findMany({
      where: {
        order: {
          userId: session.user.id
        }
      },
      include: {
        order: {
          select: {
            id: true,
            deliveryFrequency: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limit
    })

    const historyWithDetails = orderHistory.map(history => {
      let details = {}
      try {
        details = JSON.parse(history.details)
      } catch (e) {
        details = { raw: history.details }
      }

      return {
        id: history.id,
        action: history.action,
        details,
        createdAt: history.createdAt,
        order: history.order
      }
    })

    return successResponse(historyWithDetails)
  } catch (error) {
    console.error('Order history fetch error:', error)
    return serverErrorResponse()
  }
}