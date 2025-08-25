import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAdminSession } from '@/lib/security'
import { surveyCreateSchema } from '@/lib/validations/survey'
import { successResponse, errorResponse, validationErrorResponse, serverErrorResponse } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    // 管理者権限チェック
    const sessionResult = await requireAdminSession(request)
    if (!sessionResult.valid) {
      return errorResponse('FORBIDDEN', sessionResult.error || '管理者権限が必要です', 403)
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const status = searchParams.get('status') // 'active', 'inactive', 'all'
    
    const skip = (page - 1) * limit

    // クエリ条件の構築
    const where: any = {}
    if (status === 'active') {
      where.isActive = true
    } else if (status === 'inactive') {
      where.isActive = false
    }

    // アンケート一覧取得（管理者用）
    const [surveys, total] = await Promise.all([
      db.survey.findMany({
        where,
        include: {
          questions: {
            select: {
              id: true,
              type: true,
              isRequired: true
            },
            orderBy: { order: 'asc' }
          },
          _count: {
            select: {
              responses: true
            }
          }
        },
        orderBy: [
          { createdAt: 'desc' }
        ],
        skip,
        take: limit
      }),
      db.survey.count({ where })
    ])

    // レスポンス用にデータを整形
    const formattedSurveys = surveys.map(survey => ({
      id: survey.id,
      title: survey.title,
      description: survey.description,
      isActive: survey.isActive,
      startDate: survey.startDate,
      endDate: survey.endDate,
      createdAt: survey.createdAt,
      updatedAt: survey.updatedAt,
      questionCount: survey.questions.length,
      requiredQuestionCount: survey.questions.filter(q => q.isRequired).length,
      totalResponses: survey._count.responses
    }))

    const totalPages = Math.ceil(total / limit)

    return successResponse(
      formattedSurveys,
      'アンケート一覧を取得しました（管理者）'
    ).then(response => {
      response.headers.set('X-Total-Count', total.toString())
      response.headers.set('X-Total-Pages', totalPages.toString())
      response.headers.set('X-Current-Page', page.toString())
      response.headers.set('X-Per-Page', limit.toString())
      return response
    })

  } catch (error) {
    console.error('Admin survey list API error:', error)
    return serverErrorResponse('アンケート一覧の取得中にエラーが発生しました')
  }
}

export async function POST(request: NextRequest) {
  try {
    // 管理者権限チェック
    const sessionResult = await requireAdminSession(request)
    if (!sessionResult.valid) {
      return errorResponse('FORBIDDEN', sessionResult.error || '管理者権限が必要です', 403)
    }

    const body = await request.json()

    // バリデーション
    try {
      const validatedData = surveyCreateSchema.parse(body)
      
      // アンケート作成
      const survey = await db.survey.create({
        data: {
          title: validatedData.title,
          description: validatedData.description,
          startDate: validatedData.startDate,
          endDate: validatedData.endDate,
          isActive: true,
          questions: {
            create: validatedData.questions.map((question, index) => ({
              question: question.question,
              type: question.type,
              options: question.options ? JSON.stringify(question.options) : null,
              isRequired: question.required,
              order: index + 1
            }))
          }
        },
        include: {
          questions: {
            orderBy: { order: 'asc' }
          }
        }
      })

      // レスポンス用にデータを整形
      const formattedSurvey = {
        id: survey.id,
        title: survey.title,
        description: survey.description,
        isActive: survey.isActive,
        startDate: survey.startDate,
        endDate: survey.endDate,
        createdAt: survey.createdAt,
        questions: survey.questions.map(question => ({
          id: question.id,
          question: question.question,
          type: question.type,
          options: question.options ? JSON.parse(question.options) : null,
          isRequired: question.isRequired,
          order: question.order
        }))
      }

      return successResponse(
        formattedSurvey,
        'アンケートを作成しました',
        201
      )

    } catch (validationError) {
      return validationErrorResponse(validationError)
    }

  } catch (error) {
    console.error('Admin survey create API error:', error)
    return serverErrorResponse('アンケートの作成中にエラーが発生しました')
  }
}