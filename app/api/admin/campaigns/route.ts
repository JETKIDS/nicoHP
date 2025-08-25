import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { db } from '@/lib/db'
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

const campaignSchema = z.object({
  title: z.string().min(1, 'タイトルは必須です'),
  description: z.string().min(1, '説明は必須です'),
  startDate: z.string().refine((date) => !isNaN(Date.parse(date)), '有効な開始日を入力してください'),
  endDate: z.string().refine((date) => !isNaN(Date.parse(date)), '有効な終了日を入力してください'),
  maxParticipants: z.number().positive().optional()
})

export async function GET(request: NextRequest) {
  try {
    // 管理者権限チェック
    if (!(await checkAdminPermission())) {
      return errorResponse('管理者権限が必要です', 403)
    }

    const campaigns = await db.campaign.findMany({
      include: {
        _count: {
          select: {
            applications: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    const campaignsWithStats = campaigns.map(campaign => ({
      ...campaign,
      participantCount: campaign._count.applications
    }))

    return successResponse(campaignsWithStats)
  } catch (error) {
    console.error('Admin campaigns fetch error:', error)
    return serverErrorResponse()
  }
}

export async function POST(request: NextRequest) {
  try {
    // 管理者権限チェック
    if (!(await checkAdminPermission())) {
      return errorResponse('管理者権限が必要です', 403)
    }

    const body = await request.json()
    const validatedData = campaignSchema.parse(body)

    // 日付の妥当性チェック
    const startDate = new Date(validatedData.startDate)
    const endDate = new Date(validatedData.endDate)

    if (endDate <= startDate) {
      return validationErrorResponse('終了日は開始日より後である必要があります')
    }

    const campaign = await db.campaign.create({
      data: {
        title: validatedData.title,
        description: validatedData.description,
        startDate,
        endDate,
        maxParticipants: validatedData.maxParticipants || null
      }
    })

    return successResponse(campaign, 201)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return validationErrorResponse(error.errors[0].message)
    }
    
    console.error('Campaign creation error:', error)
    return serverErrorResponse()
  }
}