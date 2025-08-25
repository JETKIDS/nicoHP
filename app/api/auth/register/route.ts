import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { registerSchema } from '@/lib/validations/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // バリデーション
    const validatedData = registerSchema.parse(body)
    
    // メールアドレスの重複チェック
    const existingUser = await db.user.findUnique({
      where: {
        email: validatedData.email
      }
    })
    
    if (existingUser) {
      return NextResponse.json(
        {
          error: {
            code: 'EMAIL_ALREADY_EXISTS',
            message: 'このメールアドレスは既に登録されています'
          }
        },
        { status: 400 }
      )
    }
    
    // パスワードのハッシュ化
    const saltRounds = 12
    const hashedPassword = await bcrypt.hash(validatedData.password, saltRounds)
    
    // ユーザーの作成
    const user = await db.user.create({
      data: {
        name: validatedData.name,
        email: validatedData.email,
        password: hashedPassword,
        phone: validatedData.phone,
        address: validatedData.address,
        role: 'CUSTOMER',
        isActive: true
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        address: true,
        role: true,
        isActive: true,
        createdAt: true
      }
    })
    
    return NextResponse.json(
      {
        message: 'アカウントが正常に作成されました',
        user
      },
      { status: 201 }
    )
    
  } catch (error) {
    console.error('Registration error:', error)
    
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
    
    // データベースエラー
    if (error instanceof Error && error.message.includes('Unique constraint')) {
      return NextResponse.json(
        {
          error: {
            code: 'EMAIL_ALREADY_EXISTS',
            message: 'このメールアドレスは既に登録されています'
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