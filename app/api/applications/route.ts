import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { successResponse, errorResponse, validationErrorResponse, serverErrorResponse } from '@/lib/api-response'
import { z } from 'zod'
import { sendApplicationConfirmationEmail } from '@/lib/email'

const applicationSchema = z.object({
  name: z.string().min(1, '名前は必須です'),
  email: z.string().email('有効なメールアドレスを入力してください'),
  phone: z.string().min(1, '電話番号は必須です'),
  address: z.string().min(1, '住所は必須です'),
  deliveryFrequency: z.string().min(1, '配達頻度は必須です'),
  products: z.array(z.object({
    productId: z.string().min(1, '商品IDは必須です'),
    quantity: z.number().min(1, '数量は1以上である必要があります')
  })).min(1, '最低1つの商品を選択してください')
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = applicationSchema.parse(body)

    // メールアドレスの重複チェック
    const existingUser = await db.user.findUnique({
      where: { email: validatedData.email }
    })

    if (existingUser) {
      return validationErrorResponse('このメールアドレスは既に登録されています')
    }

    // 既存の申し込みチェック
    const existingApplication = await db.application.findFirst({
      where: { 
        email: validatedData.email,
        status: { in: ['PENDING', 'APPROVED'] }
      }
    })

    if (existingApplication) {
      return validationErrorResponse('このメールアドレスで既に申し込みが存在します')
    }

    // 商品の存在確認
    const productIds = validatedData.products.map(p => p.productId)
    const products = await db.product.findMany({
      where: {
        id: { in: productIds },
        isActive: true
      }
    })

    if (products.length !== productIds.length) {
      return validationErrorResponse('無効な商品が含まれています')
    }

    // トランザクションで申し込みを作成
    const application = await db.$transaction(async (tx) => {
      // 申し込み作成
      const newApplication = await tx.application.create({
        data: {
          name: validatedData.name,
          email: validatedData.email,
          phone: validatedData.phone,
          address: validatedData.address,
          deliveryFrequency: validatedData.deliveryFrequency,
          status: 'PENDING'
        }
      })

      // 申し込み商品作成
      await tx.applicationProduct.createMany({
        data: validatedData.products.map(product => ({
          applicationId: newApplication.id,
          productId: product.productId,
          quantity: product.quantity
        }))
      })

      return newApplication
    })

    // 確認メール送信
    try {
      await sendApplicationConfirmationEmail(
        validatedData.email,
        validatedData.name,
        validatedData.products.map(p => {
          const product = products.find(prod => prod.id === p.productId)
          return {
            name: product?.name || '',
            quantity: p.quantity,
            unit: product?.unit || ''
          }
        }),
        validatedData.deliveryFrequency
      )
    } catch (emailError) {
      console.error('Application confirmation email error:', emailError)
      // メール送信エラーは処理を止めない
    }

    return successResponse({
      message: '新規申し込みを受け付けました。確認メールをお送りしましたのでご確認ください。',
      application: {
        id: application.id,
        name: application.name,
        email: application.email,
        status: application.status
      }
    }, 201)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error.errors[0].message)
    }
    
    console.error('Application creation error:', error)
    return serverErrorResponse()
  }
}