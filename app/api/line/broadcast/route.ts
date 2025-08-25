import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { broadcastLineMessage } from '@/lib/line'
import { successResponse, errorResponse, validationErrorResponse, serverErrorResponse } from '@/lib/api-response'
import { z } from 'zod'

// 管理者権限チェック
async function checkAdminPermission() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return false
  }
  return true
}

const broadcastSchema = z.object({
  message: z.string().min(1, 'メッセージは必須です').max(2000, 'メッセージは2000文字以内で入力してください')
})

export async function POST(request: NextRequest) {
  try {
    // 管理者権限チェック
    if (!(await checkAdminPermission())) {
      return errorResponse('管理者権限が必要です', 403)
    }

    const body = await request.json()
    const validatedData = broadcastSchema.parse(body)

    // LINE一斉配信
    try {
      await broadcastLineMessage(validatedData.message)
      
      return successResponse({
        message: 'LINE一斉配信を送信しました',
        broadcastMessage: validatedData.message
      })
    } catch (lineError) {
      console.error('LINE broadcast error:', lineError)
      return serverErrorResponse('LINE一斉配信の送信に失敗しました')
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error.errors[0].message)
    }
    
    console.error('LINE broadcast error:', error)
    return serverErrorResponse()
  }
}