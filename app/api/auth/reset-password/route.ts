import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { db } from '@/lib/db'
import { passwordResetRequestSchema } from '@/lib/validations/auth'
import { sendPasswordResetEmail } from '@/lib/email'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // バリデーション
    const validatedData = passwordResetRequestSchema.parse(body)
    
    // ユーザーの存在確認
    const user = await db.user.findUnique({
      where: {
        email: validatedData.email
      }
    })
    
    // セキュリティ上、ユーザーが存在しない場合でも成功レスポンスを返す
    if (!user) {
      return NextResponse.json(
        {
          message: 'パスワードリセット用のメールを送信しました。メールをご確認ください。'
        },
        { status: 200 }
      )
    }
    
    // リセットトークンの生成
    const resetToken = crypto.randomBytes(32).toString('hex')
    const resetTokenExpiry = new Date(Date.now() + 3600000) // 1時間後に期限切れ
    
    // トークンをデータベースに保存
    await db.user.update({
      where: {
        id: user.id
      },
      data: {
        resetToken,
        resetTokenExpiry
      }
    })
    
    // パスワードリセットメールの送信
    try {
      await sendPasswordResetEmail(user.email, user.name, resetToken)
    } catch (emailError) {
      console.error('Email sending error:', emailError)
      
      // メール送信に失敗した場合、トークンを削除
      await db.user.update({
        where: {
          id: user.id
        },
        data: {
          resetToken: null,
          resetTokenExpiry: null
        }
      })
      
      return NextResponse.json(
        {
          error: {
            code: 'EMAIL_SEND_ERROR',
            message: 'メールの送信に失敗しました。しばらく時間をおいてから再度お試しください。'
          }
        },
        { status: 500 }
      )
    }
    
    return NextResponse.json(
      {
        message: 'パスワードリセット用のメールを送信しました。メールをご確認ください。'
      },
      { status: 200 }
    )
    
  } catch (error) {
    console.error('Password reset request error:', error)
    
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