import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { successResponse, errorResponse, notFoundResponse, validationErrorResponse, serverErrorResponse } from '@/lib/api-response'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { sendApplicationApprovalEmail } from '@/lib/email'

// 管理者権限チェック
async function checkAdminPermission() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return false
  }
  return true
}

const updateApplicationSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  adminNotes: z.string().optional()
})

// 仮パスワード生成
function generateTemporaryPassword(): string {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'
  let password = ''
  for (let i = 0; i < 8; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return password
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 管理者権限チェック
    if (!(await checkAdminPermission())) {
      return errorResponse('管理者権限が必要です', 403)
    }

    const body = await request.json()
    const validatedData = updateApplicationSchema.parse(body)

    // 申し込みの存在確認
    const application = await db.application.findUnique({
      where: { id: params.id },
      include: {
        products: {
          include: {
            product: true
          }
        }
      }
    })

    if (!application) {
      return notFoundResponse('申し込みが見つかりません')
    }

    if (application.status !== 'PENDING') {
      return validationErrorResponse('この申し込みは既に処理済みです')
    }

    let user = null
    let temporaryPassword = ''

    // 承認の場合はユーザーアカウントを作成
    if (validatedData.status === 'APPROVED') {
      // メールアドレスの重複チェック
      const existingUser = await db.user.findUnique({
        where: { email: application.email }
      })

      if (existingUser) {
        return validationErrorResponse('このメールアドレスは既に登録されています')
      }

      // 仮パスワード生成
      temporaryPassword = generateTemporaryPassword()
      const hashedPassword = await bcrypt.hash(temporaryPassword, 12)

      // トランザクションでユーザー作成と申し込み更新
      const result = await db.$transaction(async (tx) => {
        // ユーザー作成
        const newUser = await tx.user.create({
          data: {
            email: application.email,
            name: application.name,
            phone: application.phone,
            address: application.address,
            password: hashedPassword,
            role: 'CUSTOMER'
          }
        })

        // 初期注文設定作成
        const order = await tx.order.create({
          data: {
            userId: newUser.id,
            deliveryFrequency: application.deliveryFrequency
          }
        })

        // 注文商品作成
        await tx.orderItem.createMany({
          data: application.products.map(p => ({
            orderId: order.id,
            productId: p.productId,
            quantity: p.quantity
          }))
        })

        // 申し込み状態更新
        const updatedApplication = await tx.application.update({
          where: { id: params.id },
          data: {
            status: validatedData.status,
            adminNotes: validatedData.adminNotes,
            userId: newUser.id
          }
        })

        return { user: newUser, application: updatedApplication }
      })

      user = result.user

      // 承認メール送信
      try {
        await sendApplicationApprovalEmail(
          application.email,
          application.name,
          temporaryPassword
        )
      } catch (emailError) {
        console.error('Application approval email error:', emailError)
        // メール送信エラーは処理を止めない
      }
    } else {
      // 却下の場合は申し込み状態のみ更新
      await db.application.update({
        where: { id: params.id },
        data: {
          status: validatedData.status,
          adminNotes: validatedData.adminNotes
        }
      })
    }

    const message = validatedData.status === 'APPROVED' 
      ? '申し込みを承認し、アカウントを作成しました。承認メールを送信しました。'
      : '申し込みを却下しました。'

    return successResponse({
      message,
      application: {
        id: application.id,
        status: validatedData.status,
        adminNotes: validatedData.adminNotes
      },
      ...(user && { 
        user: {
          id: user.id,
          email: user.email,
          name: user.name
        }
      })
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error.errors[0].message)
    }
    
    console.error('Application update error:', error)
    return serverErrorResponse()
  }
}