import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { passwordResetSchema } from '@/lib/validations/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // バリデーション
    const validatedData = passwordResetSchema.parse(body)
    
    // トークンの検証
    const user = await db.user.findFirst({
      where: {
        resetToken: validatedData.token,
        resetTokenExpiry: {
          gt: new Date() // 期限切れでない
        }
      }
    })
    
    if (!user) {
      return NextResponse.json(
        {
          error: {
            code: 'INVALID_TOKEN',
            message: 'リセットトークンが無効または期限切れです。再度パスワードリセットを行ってください。'
          }
        },
        { status: 400 }
      )
    }
    
    // 新しいパスワードのハッシュ化
    const saltRounds = 12
    const hashedPassword = await bcrypt.hash(validatedData.password, saltRounds)
    
    // パスワードの更新とトークンの削除
    await db.user.update({
      where: {
        id: user.id
      },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
        updatedAt: new Date()
      }
    })
    
    return NextResponse.json(
      {
        message: 'パスワードが正常に変更されました'
      },
      { status: 200 }
    )
    
  } catch (error) {
    console.error('Password reset confirm error:', error)
    
    // Zodバリデーションエラー
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: '入力データが正しくありません',
            details: error
          }
        },
        { status: 400 }
      )
    }
    
    // その他のエラー
    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'サーバーエラーが発生しました。しばらく時間をおいてから再度お試しください。'
        }
      },
      { status: 500 }
    )
  }
}