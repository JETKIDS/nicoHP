import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { validateSession } from '@/lib/security'
import { successResponse, errorResponse, notFoundResponse, serverErrorResponse } from '@/lib/api-response'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // セッション検証
    const sessionResult = await validateSession(request)
    if (!sessionResult.valid) {
      return errorResponse('UNAUTHORIZED', sessionResult.error || '認証が必要です', 401)
    }

    const surveyId = params.id

    // アンケート詳細取得
    const survey = await db.survey.findUnique({
      where: { id: surveyId },
      include: {
        questions: {
          orderBy: { order: 'asc' }
        },
        responses: {
          where: {
            userId: sessionResult.user!.id
          },
          include: {
            answers: {
              include: {
                question: {
                  select: {
                    id: true,
                    question: true,
                    type: true
                  }
                }
              }
            }
          }
        },
        _count: {
          select: {
            responses: true
          }
        }
      }
    })

    if (!survey) {
      return notFoundResponse('指定されたアンケートが見つかりません')
    }

    // アクティブでないアンケートのチェック
    const now = new Date()
    const isAvailable = survey.isActive && 
                       (!survey.startDate || survey.startDate <= now) &&
                       (!survey.endDate || survey.endDate >= now)

    if (!isAvailable) {
      return errorResponse(
        'SURVEY_NOT_AVAILABLE',
        'このアンケートは現在回答できません',
        400
      )
    }

    // 既に回答済みかチェック
    const hasResponded = survey.responses.length > 0
    const userResponse = survey.responses[0] || null

    // 質問の選択肢をパース
    const questions = survey.questions.map(question => ({
      id: question.id,
      question: question.question,
      type: question.type,
      options: question.options ? JSON.parse(question.options) : null,
      isRequired: question.isRequired,
      order: question.order
    }))

    // ユーザーの回答をマップ
    const userAnswers: Record<string, any> = {}
    if (userResponse) {
      userResponse.answers.forEach(answer => {
        try {
          userAnswers[answer.questionId] = JSON.parse(answer.answer)
        } catch {
          userAnswers[answer.questionId] = answer.answer
        }
      })
    }

    const responseData = {
      id: survey.id,
      title: survey.title,
      description: survey.description,
      isActive: survey.isActive,
      startDate: survey.startDate,
      endDate: survey.endDate,
      createdAt: survey.createdAt,
      updatedAt: survey.updatedAt,
      questions,
      totalResponses: survey._count.responses,
      hasResponded,
      userResponse: userResponse ? {
        id: userResponse.id,
        createdAt: userResponse.createdAt,
        answers: userAnswers
      } : null
    }

    return successResponse(
      responseData,
      'アンケート詳細を取得しました'
    )

  } catch (error) {
    console.error('Survey detail API error:', error)
    return serverErrorResponse('アンケート詳細の取得中にエラーが発生しました')
  }
}