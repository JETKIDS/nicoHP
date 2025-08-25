import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { successResponse, errorResponse, validationErrorResponse, serverErrorResponse } from '@/lib/api-response'
import { sendLineMessage } from '@/lib/line'
import { z } from 'zod'

const linkAccountSchema = z.object({
  lineUserId: z.string().min(1, 'LINE User IDは必須です')
})

export async function POST(request: NextRequest) {
  try {
    // セッション検証
    const session = await getServerSession(authOptions)
    if (!session) {
      return errorResponse('認証が必要です', 401)
    }

    const body = await request.json()
    const validatedData = linkAccountSchema.parse(body)

    // 既に他のアカウントと連携されているLINE User IDかチェック
    const existingLink = await db.user.findFirst({
      where: { 
        lineUserId: validatedData.lineUserId,
        id: { not: session.user.id }
      }
    })

    if (existingLink) {
      return validationErrorResponse('このLINEアカウントは既に他のアカウントと連携されています')
    }

    // 現在のユーザーのLINE連携を更新
    const updatedUser = await db.user.update({
      where: { id: session.user.id },
      data: { lineUserId: validatedData.lineUserId }
    })

    // LINE連携完了通知を送信
    try {
      await sendLineMessage(
        validatedData.lineUserId,
        `【牛乳屋さん】アカウント連携完了

${updatedUser.name}様のアカウントとの連携が完了しました。

これからLINEで各種手続きの完了通知をお送りします。
各種手続きは下記のメニューからご利用ください。`
      )
    } catch (lineError) {
      console.error('LINE notification error:', lineError)
      // LINE通知エラーは処理を止めない
    }

    return successResponse({
      message: 'LINEアカウントとの連携が完了しました',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        lineLinked: true
      }
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error.errors[0].message)
    }
    
    console.error('LINE account link error:', error)
    return serverErrorResponse()
  }
}

// 連携解除
export async function DELETE(request: NextRequest) {
  try {
    // セッション検証
    const session = await getServerSession(authOptions)
    if (!session) {
      return errorResponse('認証が必要です', 401)
    }

    // ユーザーのLINE連携を解除
    const updatedUser = await db.user.update({
      where: { id: session.user.id },
      data: { lineUserId: null }
    })

    return successResponse({
      message: 'LINEアカウントとの連携を解除しました',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        lineLinked: false
      }
    })
  } catch (error) {
    console.error('LINE account unlink error:', error)
    return serverErrorResponse()
  }
}