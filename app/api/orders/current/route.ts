import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { successResponse, errorResponse, serverErrorResponse } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    // セッション検証
    const session = await getServerSession(authOptions)
    if (!session) {
      return errorResponse('認証が必要です', 401)
    }

    // ユーザーの現在の注文設定を取得
    const currentOrder = await db.order.findFirst({
      where: {
        userId: session.user.id
      },
      include: {
        orderItems: {
          include: {
            product: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    if (!currentOrder) {
      return successResponse({
        order: null,
        message: '現在の配達設定がありません'
      })
    }

    const orderWithDetails = {
      id: currentOrder.id,
      deliveryFrequency: currentOrder.deliveryFrequency,
      items: currentOrder.orderItems.map(item => ({
        id: item.id,
        quantity: item.quantity,
        product: {
          id: item.product.id,
          name: item.product.name,
          description: item.product.description,
          price: item.product.price,
          unit: item.product.unit
        }
      })),
      totalAmount: currentOrder.orderItems.reduce(
        (total, item) => total + (item.quantity * item.product.price), 
        0
      )
    }

    return successResponse(orderWithDetails)
  } catch (error) {
    console.error('Current order fetch error:', error)
    return serverErrorResponse()
  }
}