import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { requireAdminSession } from '@/lib/security'
import { successResponse, errorResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-response'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // 管理者権限チェック
    const sessionResult = await requireAdminSession(request)
    if (!sessionResult.valid) {
      return errorResponse('FORBIDDEN', sessionResult.error || '管理者権限が必要です', 403)
    }

    const surveyId = params.id
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const format = searchParams.get('format') // 'json', 'csv'
    
    const skip = (page - 1) * limit

    // アンケートの存在確認
    const survey = await db.survey.findUnique({
      where: { id: surveyId },
      include: {
        questions: {
          orderBy: { order: 'asc' }
        }
      }
    })

    if (!survey) {
      return notFoundResponse('指定されたアンケートが見つかりません')
    }

    // 回答データ取得
    const [responses, total] = await Promise.all([
      db.surveyResponse.findMany({
        where: { surveyId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true
            }
          },
          answers: {
            include: {
              question: {
                select: {
                  id: true,
                  question: true,
                  type: true,
                  order: true
                }
              }
            },
            orderBy: {
              question: { order: 'asc' }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      db.surveyResponse.count({ where: { surveyId } })
    ])

    if (format === 'csv') {
      // CSV形式でのエクスポート
      const csvData = generateCSV(survey, responses)
      
      return new Response(csvData, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="survey_${surveyId}_responses.csv"`
        }
      })
    }

    // JSON形式でのレスポンス
    const formattedResponses = responses.map(response => {
      const answersMap: Record<string, any> = {}
      response.answers.forEach(answer => {
        try {
          answersMap[answer.questionId] = JSON.parse(answer.answer)
        } catch {
          answersMap[answer.questionId] = answer.answer
        }
      })

      return {
        id: response.id,
        createdAt: response.createdAt,
        user: {
          id: response.user.id,
          name: response.user.name,
          email: response.user.email
        },
        answers: answersMap,
        formattedAnswers: response.answers.map(answer => ({
          questionId: answer.questionId,
          question: answer.question.question,
          questionType: answer.question.type,
          answer: (() => {
            try {
              return JSON.parse(answer.answer)
            } catch {
              return answer.answer
            }
          })()
        }))
      }
    })

    const responseData = {
      survey: {
        id: survey.id,
        title: survey.title,
        description: survey.description,
        questions: survey.questions.map(q => ({
          id: q.id,
          question: q.question,
          type: q.type,
          options: q.options ? JSON.parse(q.options) : null,
          isRequired: q.isRequired,
          order: q.order
        }))
      },
      responses: formattedResponses,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }

    return successResponse(
      responseData,
      'アンケート回答データを取得しました'
    )

  } catch (error) {
    console.error('Admin survey responses API error:', error)
    return serverErrorResponse('アンケート回答データの取得中にエラーが発生しました')
  }
}

function generateCSV(survey: any, responses: any[]): string {
  const headers = [
    'Response ID',
    'User ID',
    'User Name',
    'User Email',
    'Response Date',
    ...survey.questions.map((q: any) => `Q${q.order}: ${q.question}`)
  ]

  const rows = responses.map(response => {
    const answersMap: Record<string, any> = {}
    response.answers.forEach((answer: any) => {
      try {
        answersMap[answer.questionId] = JSON.parse(answer.answer)
      } catch {
        answersMap[answer.questionId] = answer.answer
      }
    })

    return [
      response.id,
      response.user.id,
      response.user.name,
      response.user.email,
      response.createdAt.toISOString(),
      ...survey.questions.map((q: any) => {
        const answer = answersMap[q.id]
        if (Array.isArray(answer)) {
          return answer.join('; ')
        }
        return answer || ''
      })
    ]
  })

  const csvContent = [
    headers.join(','),
    ...rows.map(row => 
      row.map(cell => 
        typeof cell === 'string' && cell.includes(',') 
          ? `"${cell.replace(/"/g, '""')}"` 
          : cell
      ).join(',')
    )
  ].join('\n')

  return '\uFEFF' + csvContent // BOM for UTF-8
}