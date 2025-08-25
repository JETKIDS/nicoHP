import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
import { successResponse, errorResponse, serverErrorResponse } from '@/lib/api-response'

// 管理者権限チェック
async function checkAdminPermission() {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'ADMIN') {
    return false
  }
  return true
}

export async function GET(request: NextRequest) {
  try {
    // 管理者権限チェック
    if (!(await checkAdminPermission())) {
      return errorResponse('管理者権限が必要です', 403)
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status') // pending, approved, rejected
    const limit = parseInt(searchParams.get('limit') || '50')

    const whereClause = status ? { status: status.toUpperCase() } : {}

    const applications = await db.application.findMany({
      where: whereClause,
      include: {
        products: {
          include: {
            product: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: limit
    })

    const applicationsWithDetails = applications.map(app => ({
      id: app.id,
      name: app.name,
      email: app.email,
      phone: app.phone,
      address: app.address,
      deliveryFrequency: app.deliveryFrequency,
      status: app.status,
      adminNotes: app.adminNotes,
      createdAt: app.createdAt,
      updatedAt: app.updatedAt,
      products: app.products.map(p => ({
        id: p.id,
        quantity: p.quantity,
        product: {
          id: p.product.id,
          name: p.product.name,
          price: p.product.price,
          unit: p.product.unit
        }
      })),
      totalAmount: app.products.reduce(
        (total, p) => total + (p.quantity * p.product.price * 4), // 月額概算（週1回ベース）
        0
      )
    }))

    return successResponse(applicationsWithDetails)
  } catch (error) {
    console.error('Admin applications fetch error:', error)
    return serverErrorResponse()
  }
}