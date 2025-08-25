import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { successResponse, errorResponse, validationErrorResponse, serverErrorResponse } from '@/lib/api-response'
import { z } from 'zod'

const quantityChangeSchema = z.object({
  items: z.array(z.object({
    productId: z.string().min(1, '商品IDは必須です'),
    quantity: z.number().min(0, '数量は0以上である必要があります').max(99, '数量は99以下である必要があります')
  })).min(1, '最低1つの商品を選択してください')
})

export async function PUT(request: NextRequest) {
  try {
    // セッション検証
    const session = await getServerSession(authOptions)
    if (!session) {
      return errorResponse('認証が必要です', 401)
    }

    const body = await request.json()
    const validatedData = quantityChangeSchema.parse(body)

    // 現在の注文設定を取得
    let currentOrder = await db.order.findFirst({
      where: {
        userId: session.user.id
      },
      include: {
        orderItems: true
      }
    })

    // 注文設定が存在しない場合は新規作成
    if (!currentOrder) {
      currentOrder = await db.order.create({
        data: {
          userId: session.user.id,
          deliveryFrequency: '毎日' // デフォルト値
        },
        include: {
          orderItems: true
        }
      })
    }

    // 商品の存在確認
    const productIds = validatedData.items.map(item => item.productId)
    const products = await db.product.findMany({
      where: {
        id: { in: productIds },
        isActive: true
      }
    })

    if (products.length !== productIds.length) {
      return validationErrorResponse('無効な商品が含まれています')
    }

    // トランザクションで注文アイテムを更新
    await db.$transaction(async (tx) => {
      // 既存の注文アイテムを削除
      await tx.orderItem.deleteMany({
        where: {
          orderId: currentOrder!.id
        }
      })

      // 新しい注文アイテムを作成（数量が0より大きいもののみ）
      const itemsToCreate = validatedData.items.filter(item => item.quantity > 0)
      
      if (itemsToCreate.length > 0) {
        await tx.orderItem.createMany({
          data: itemsToCreate.map(item => ({
            orderId: currentOrder!.id,
            productId: item.productId,
            quantity: item.quantity
          }))
        })
      }

      // 変更リクエスト履歴を記録
      await tx.orderHistory.create({
        data: {
          orderId: currentOrder!.id,
          action: '数量変更リクエスト',
          details: JSON.stringify({
            items: validatedData.items,
            requestedAt: new Date().toISOString()
          }),
          status: 'pending'
        }
      })
    })

    // 更新後の注文情報を取得
    const updatedOrder = await db.order.findUnique({
      where: { id: currentOrder.id },
      include: {
        orderItems: {
          include: {
            product: true
          }
        }
      }
    })

    // LINE通知送信（非同期、エラーは無視）
    try {
      const itemsText = updatedOrder!.orderItems
        .map(item => `${item.product.name} ${item.quantity}${item.product.unit}`)
        .join('\n')
      
      await fetch('/api/line/send-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: session.user.id,
          type: 'quantity',
          details: `変更内容:\n${itemsText}`
        })
      })
    } catch (lineError) {
      console.error('LINE notification error:', lineError)
      // LINE通知エラーは処理を止めない
    }

    return successResponse({
      message: '数量変更リクエストを受け付けました。配達管理システムで処理され次第、変更が反映されます。',
      order: {
        id: updatedOrder!.id,
        items: updatedOrder!.orderItems.map(item => ({
          id: item.id,
          quantity: item.quantity,
          product: {
            id: item.product.id,
            name: item.product.name,
            price: item.product.price,
            unit: item.product.unit
          }
        }))
      }
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error.errors[0].message)
    }
    
    console.error('Quantity change error:', error)
    return serverErrorResponse()
  }
}