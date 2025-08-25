import { surveyResponseSchema, surveyCreateSchema } from '@/lib/validations/survey'

describe('Survey Validations', () => {
  describe('surveyResponseSchema', () => {
    it('validates valid survey response', () => {
      const validData = {
        surveyId: 'survey123',
        responses: {
          'question1': 'Text answer',
          'question2': ['option1', 'option2'],
          'question3': 4,
        },
      }

      const result = surveyResponseSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('rejects empty surveyId', () => {
      const invalidData = {
        surveyId: '',
        responses: { 'question1': 'answer' },
      }

      const result = surveyResponseSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('アンケートIDが必要です')
      }
    })

    it('rejects empty responses', () => {
      const invalidData = {
        surveyId: 'survey123',
        responses: {},
      }

      const result = surveyResponseSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('少なくとも1つの質問に回答してください')
      }
    })

    it('accepts different response types', () => {
      const validData = {
        surveyId: 'survey123',
        responses: {
          'text_question': 'Text answer',
          'radio_question': 'option1',
          'checkbox_question': ['option1', 'option2'],
          'rating_question': 5,
        },
      }

      const result = surveyResponseSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })
  })

  describe('surveyCreateSchema', () => {
    it('validates valid survey creation data', () => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      const nextWeek = new Date()
      nextWeek.setDate(nextWeek.getDate() + 7)

      const validData = {
        title: 'Test Survey',
        description: 'This is a test survey',
        startDate: tomorrow,
        endDate: nextWeek,
        questions: [
          {
            question: 'What is your name?',
            type: 'text',
            required: true,
          },
          {
            question: 'Choose your favorite color',
            type: 'radio',
            options: ['Red', 'Blue', 'Green'],
            required: false,
          },
        ],
      }

      const result = surveyCreateSchema.safeParse(validData)
      expect(result.success).toBe(true)
    })

    it('rejects empty title', () => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      const nextWeek = new Date()
      nextWeek.setDate(nextWeek.getDate() + 7)

      const invalidData = {
        title: '',
        description: 'Description',
        startDate: tomorrow,
        endDate: nextWeek,
        questions: [
          {
            question: 'Test question',
            type: 'text',
            required: true,
          },
        ],
      }

      const result = surveyCreateSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('タイトルを入力してください')
      }
    })

    it('rejects past start date', () => {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)

      const invalidData = {
        title: 'Test Survey',
        description: 'Description',
        startDate: yesterday,
        endDate: tomorrow,
        questions: [
          {
            question: 'Test question',
            type: 'text',
            required: true,
          },
        ],
      }

      const result = surveyCreateSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('開始日は今日以降の日付を選択してください')
      }
    })

    it('rejects end date before start date', () => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      const today = new Date()

      const invalidData = {
        title: 'Test Survey',
        description: 'Description',
        startDate: tomorrow,
        endDate: today,
        questions: [
          {
            question: 'Test question',
            type: 'text',
            required: true,
          },
        ],
      }

      const result = surveyCreateSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('終了日は開始日より後の日付を選択してください')
      }
    })

    it('rejects survey without questions', () => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      const nextWeek = new Date()
      nextWeek.setDate(nextWeek.getDate() + 7)

      const invalidData = {
        title: 'Test Survey',
        description: 'Description',
        startDate: tomorrow,
        endDate: nextWeek,
        questions: [],
      }

      const result = surveyCreateSchema.safeParse(invalidData)
      expect(result.success).toBe(false)
      if (!result.success) {
        expect(result.error.issues[0].message).toBe('少なくとも1つの質問を追加してください')
      }
    })

    it('validates question types', () => {
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      const nextWeek = new Date()
      nextWeek.setDate(nextWeek.getDate() + 7)

      const validTypes = ['text', 'radio', 'checkbox', 'rating']
      
      validTypes.forEach(type => {
        const validData = {
          title: 'Test Survey',
          description: 'Description',
          startDate: tomorrow,
          endDate: nextWeek,
          questions: [
            {
              question: 'Test question',
              type,
              required: true,
            },
          ],
        }

        const result = surveyCreateSchema.safeParse(validData)
        expect(result.success).toBe(true)
      })
    })
  })
})