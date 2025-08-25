import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { sendLineMessage, createProcedureCompletionMessage } from '@/lib/line'
import { successResponse, errorResponse, validationErrorResponse, serverErrorResponse } from '@/lib/api-response'
import { z } from 'zod'

const notificationSchema = z.object({
  userId: z.string().min(1, 'ユーザーIDは必須です'),
  type: z.enum(['quantity', 'holiday', 'campaign']),
  details: z.string().min(1, '詳細は必須です')
})

export async function POST(request: NextRequest) {
  try {
    // セッション検証（管理者権限は不要、システム内部からの呼び出しも想定）
    const session = await getServerSession(authOptions)
    if (!session) {
      return errorResponse('認証が必要です', 401)
    }

    const body = await request.json()
    const validatedData = notificationSchema.parse(body)

    // ユーザーのLINE連携状況を確認
    const user = await db.user.findUnique({
      where: { id: validatedData.userId },
      select: { 
        id: true, 
        name: true, 
        lineUserId: true 
      }
    })

    if (!user) {
      return validationErrorResponse('ユーザーが見つかりません')
    }

    if (!user.lineUserId) {
      return successResponse({
        message: 'ユーザーはLINE連携していないため、通知をスキップしました',
        sent: false
      })
    }

    // 通知メッセージを作成
    const message = createProcedureCompletionMessage(
      validatedData.type,
      validatedData.details
    )

    // LINE通知送信
    try {
      await sendLineMessage(user.lineUserId, message)
      
      return successResponse({
        message: 'LINE通知を送信しました',
        sent: true,
        user: {
          id: user.id,
          name: user.name
        }
      })
    } catch (lineError) {
      console.error('LINE notification send error:', lineError)
      return serverErrorResponse('LINE通知の送信に失敗しました')
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error.errors[0].message)
    }
    
    console.error('LINE notification error:', error)
    return serverErrorResponse()
  }
}