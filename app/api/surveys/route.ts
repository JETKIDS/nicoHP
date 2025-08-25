import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { validateSession } from '@/lib/security'
import { successResponse, errorResponse, serverErrorResponse } from '@/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    // セッション検証
    const sessionResult = await validateSession(request)
    if (!sessionResult.valid) {
      return errorResponse('UNAUTHORIZED', sessionResult.error || '認証が必要です', 401)
    }

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const status = searchParams.get('status') // 'active', 'all'
    
    const skip = (page - 1) * limit

    // クエリ条件の構築
    const where: any = {}
    
    if (status !== 'all') {
      where.isActive = true
      where.startDate = { lte: new Date() }
      where.OR = [
        { endDate: null },
        { endDate: { gte: new Date() } }
      ]
    }

    // アンケート一覧取得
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
          responses: {
            where: {
              userId: sessionResult.user!.id
            },
            select: {
              id: true,
              createdAt: true
            }
          },
          _count: {
            select: {
              responses: true
            }
          }
        },
        orderBy: [
          { startDate: 'desc' },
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
      totalResponses: survey._count.responses,
      hasResponded: survey.responses.length > 0,
      respondedAt: survey.responses[0]?.createdAt || null
    }))

    const totalPages = Math.ceil(total / limit)

    return successResponse(
      formattedSurveys,
      'アンケート一覧を取得しました',
      200
    ).then(response => {
      // ページネーション情報をヘッダーに追加
      response.headers.set('X-Total-Count', total.toString())
      response.headers.set('X-Total-Pages', totalPages.toString())
      response.headers.set('X-Current-Page', page.toString())
      response.headers.set('X-Per-Page', limit.toString())
      return response
    })

  } catch (error) {
    console.error('Survey list API error:', error)
    return serverErrorResponse('アンケート一覧の取得中にエラーが発生しました')
  }
}