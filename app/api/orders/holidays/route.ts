import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { successResponse, errorResponse, validationErrorResponse, serverErrorResponse } from '@/lib/api-response'
import { z } from 'zod'
import { sendHolidayConfirmationEmail } from '@/lib/email'

const holidaySchema = z.object({
  startDate: z.string().refine((date) => !isNaN(Date.parse(date)), '有効な開始日を入力してください'),
  endDate: z.string().refine((date) => !isNaN(Date.parse(date)), '有効な終了日を入力してください'),
  reason: z.string().optional()
})

export async function GET(request: NextRequest) {
  try {
    // セッション検証
    const session = await getServerSession(authOptions)
    if (!session) {
      return errorResponse('認証が必要です', 401)
    }

    // ユーザーのお休み履歴を取得
    const holidays = await db.holiday.findMany({
      where: {
        userId: session.user.id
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
        startDate: 'desc'
      }
    })

    const now = new Date()
    const holidaysWithStatus = holidays.map(holiday => ({
      ...holiday,
      status: holiday.endDate < now ? 'completed' : 
              holiday.startDate <= now ? 'active' : 'scheduled'
    }))

    return successResponse(holidaysWithStatus)
  } catch (error) {
    console.error('Holidays fetch error:', error)
    return serverErrorResponse()
  }
}

export async function POST(request: NextRequest) {
  try {
    // セッション検証
    const session = await getServerSession(authOptions)
    if (!session) {
      return errorResponse('認証が必要です', 401)
    }

    const body = await request.json()
    const validatedData = holidaySchema.parse(body)

    const startDate = new Date(validatedData.startDate)
    const endDate = new Date(validatedData.endDate)
    const now = new Date()

    // バリデーション
    if (startDate < now) {
      return validationErrorResponse('開始日は今日以降である必要があります')
    }

    if (endDate <= startDate) {
      return validationErrorResponse('終了日は開始日より後である必要があります')
    }

    // 最大お休み期間のチェック（例：3ヶ月）
    const maxDays = 90
    const diffTime = endDate.getTime() - startDate.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays > maxDays) {
      return validationErrorResponse(`お休み期間は最大${maxDays}日までです`)
    }

    // 現在の注文設定を取得
    const currentOrder = await db.order.findFirst({
      where: {
        userId: session.user.id
      }
    })

    if (!currentOrder) {
      return validationErrorResponse('配達設定がありません')
    }

    // 重複するお休み期間のチェック
    const overlappingHoliday = await db.holiday.findFirst({
      where: {
        userId: session.user.id,
        OR: [
          {
            AND: [
              { startDate: { lte: startDate } },
              { endDate: { gte: startDate } }
            ]
          },
          {
            AND: [
              { startDate: { lte: endDate } },
              { endDate: { gte: endDate } }
            ]
          },
          {
            AND: [
              { startDate: { gte: startDate } },
              { endDate: { lte: endDate } }
            ]
          }
        ]
      }
    })

    if (overlappingHoliday) {
      return validationErrorResponse('指定した期間は既にお休み設定されています')
    }

    // お休みリクエストを作成
    const holiday = await db.holiday.create({
      data: {
        userId: session.user.id,
        orderId: currentOrder.id,
        startDate,
        endDate,
        reason: validatedData.reason || null
      },
      include: {
        user: true,
        order: true
      }
    })

    // 確認メール送信
    try {
      await sendHolidayConfirmationEmail(
        holiday.user.email,
        holiday.user.name,
        startDate,
        endDate,
        validatedData.reason
      )
    } catch (emailError) {
      console.error('Holiday confirmation email error:', emailError)
      // メール送信エラーは処理を止めない
    }

    // LINE通知送信（非同期、エラーは無視）
    try {
      const formatDate = (date: Date) => date.toLocaleDateString('ja-JP', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
      
      const details = `お休み期間: ${formatDate(startDate)} ～ ${formatDate(endDate)}${
        validatedData.reason ? `\n理由: ${validatedData.reason}` : ''
      }`
      
      await fetch('/api/line/send-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: session.user.id,
          type: 'holiday',
          details
        })
      })
    } catch (lineError) {
      console.error('LINE notification error:', lineError)
      // LINE通知エラーは処理を止めない
    }

    return successResponse({
      message: 'お休みリクエストを受け付けました。配達管理システムで処理され次第、お休み期間が適用されます。',
      holiday: {
        id: holiday.id,
        startDate: holiday.startDate,
        endDate: holiday.endDate,
        reason: holiday.reason
      }
    }, 201)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error.errors[0].message)
    }
    
    console.error('Holiday creation error:', error)
    return serverErrorResponse()
  }
}