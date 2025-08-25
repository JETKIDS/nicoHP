import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { validateSession } from '@/lib/security'
import { surveyResponseSchema } from '@/lib/validations/survey'
import { successResponse, errorResponse, notFoundResponse, validationErrorResponse, serverErrorResponse } from '@/lib/api-response'

export async function POST(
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
    const body = await request.json()

    // バリデーション
    try {
      const validatedData = surveyResponseSchema.parse({
        surveyId,
        responses: body.responses
      })
    } catch (validationError) {
      return validationErrorResponse(validationError)
    }

    // アンケートの存在確認と有効性チェック
    const survey = await db.survey.findUnique({
      where: { id: surveyId },
      include: {
        questions: true,
        responses: {
          where: {
            userId: sessionResult.user!.id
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
    if (survey.responses.length > 0) {
      return errorResponse(
        'ALREADY_RESPONDED',
        'このアンケートには既に回答済みです',
        400
      )
    }

    // 必須質問の回答チェック
    const requiredQuestions = survey.questions.filter(q => q.isRequired)
    const missingRequired = requiredQuestions.filter(q => 
      !body.responses[q.id] || 
      (Array.isArray(body.responses[q.id]) && body.responses[q.id].length === 0) ||
      body.responses[q.id] === ''
    )

    if (missingRequired.length > 0) {
      return errorResponse(
        'MISSING_REQUIRED_ANSWERS',
        '必須項目に回答してください',
        400,
        {
          missingQuestions: missingRequired.map(q => ({
            id: q.id,
            question: q.question
          }))
        }
      )
    }

    // 回答の形式チェック
    const invalidAnswers = []
    for (const question of survey.questions) {
      const answer = body.responses[question.id]
      if (answer === undefined || answer === null) continue

      // 質問タイプに応じた検証
      switch (question.type) {
        case 'RADIO':
          if (typeof answer !== 'string') {
            invalidAnswers.push({ questionId: question.id, error: 'ラジオボタンの回答は文字列である必要があります' })
          }
          break
        case 'CHECKBOX':
          if (!Array.isArray(answer)) {
            invalidAnswers.push({ questionId: question.id, error: 'チェックボックスの回答は配列である必要があります' })
          }
          break
        case 'RATING':
          if (typeof answer !== 'number' || answer < 1 || answer > 5) {
            invalidAnswers.push({ questionId: question.id, error: '評価は1-5の数値である必要があります' })
          }
          break
        case 'TEXT':
          if (typeof answer !== 'string') {
            invalidAnswers.push({ questionId: question.id, error: 'テキストの回答は文字列である必要があります' })
          }
          break
      }
    }

    if (invalidAnswers.length > 0) {
      return errorResponse(
        'INVALID_ANSWER_FORMAT',
        '回答の形式が正しくありません',
        400,
        { invalidAnswers }
      )
    }

    // データベースに回答を保存
    const surveyResponse = await db.surveyResponse.create({
      data: {
        surveyId,
        userId: sessionResult.user!.id,
        answers: {
          create: Object.entries(body.responses).map(([questionId, answer]) => ({
            questionId,
            answer: JSON.stringify(answer)
          }))
        }
      },
      include: {
        answers: {
          include: {
            question: {
              select: {
                question: true,
                type: true
              }
            }
          }
        }
      }
    })

    // レスポンス用にデータを整形
    const formattedResponse = {
      id: surveyResponse.id,
      surveyId: surveyResponse.surveyId,
      createdAt: surveyResponse.createdAt,
      answers: surveyResponse.answers.map(answer => ({
        questionId: answer.questionId,
        question: answer.question.question,
        questionType: answer.question.type,
        answer: JSON.parse(answer.answer)
      }))
    }

    return successResponse(
      formattedResponse,
      'アンケートの回答を送信しました',
      201
    )

  } catch (error) {
    console.error('Survey response API error:', error)
    return serverErrorResponse('アンケート回答の送信中にエラーが発生しました')
  }
}