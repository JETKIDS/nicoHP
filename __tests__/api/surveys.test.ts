import { createMocks } from 'node-mocks-http'
import { GET } from '@/app/api/surveys/route'
import { db } from '@/lib/db'
import { validateSession } from '@/lib/security'

// Mock dependencies
jest.mock('@/lib/db', () => ({
  db: {
    survey: {
      findMany: jest.fn(),
      count: jest.fn(),
    },
  },
}))

jest.mock('@/lib/security', () => ({
  validateSession: jest.fn(),
}))

const mockDb = db as jest.Mocked<typeof db>
const mockValidateSession = validateSession as jest.MockedFunction<typeof validateSession>

describe('/api/surveys', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('GET', () => {
    it('returns surveys for authenticated user', async () => {
      // Mock authenticated user
      mockValidateSession.mockResolvedValue({
        valid: true,
        user: { id: 'user1', name: 'Test User', email: 'test@example.com', role: 'CUSTOMER' },
        error: null,
      })

      // Mock database response
      const mockSurveys = [
        {
          id: 'survey1',
          title: 'Test Survey',
          description: 'Test Description',
          isActive: true,
          startDate: new Date(),
          endDate: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          questions: [
            { id: 'q1', type: 'TEXT', isRequired: true },
            { id: 'q2', type: 'RADIO', isRequired: false },
          ],
          responses: [],
          _count: { responses: 5 },
        },
      ]

      mockDb.survey.findMany.mockResolvedValue(mockSurveys)
      mockDb.survey.count.mockResolvedValue(1)

      const { req } = createMocks({
        method: 'GET',
        url: '/api/surveys',
      })

      const response = await GET(req as any)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.success).toBe(true)
      expect(data.data).toHaveLength(1)
      expect(data.data[0]).toMatchObject({
        id: 'survey1',
        title: 'Test Survey',
        questionCount: 2,
        requiredQuestionCount: 1,
        totalResponses: 5,
        hasResponded: false,
      })
    })

    it('returns 401 for unauthenticated user', async () => {
      mockValidateSession.mockResolvedValue({
        valid: false,
        user: null,
        error: '認証が必要です',
      })

      const { req } = createMocks({
        method: 'GET',
        url: '/api/surveys',
      })

      const response = await GET(req as any)
      const data = await response.json()

      expect(response.status).toBe(401)
      expect(data.success).toBe(false)
      expect(data.error.code).toBe('UNAUTHORIZED')
    })

    it('handles pagination parameters', async () => {
      mockValidateSession.mockResolvedValue({
        valid: true,
        user: { id: 'user1', name: 'Test User', email: 'test@example.com', role: 'CUSTOMER' },
        error: null,
      })

      mockDb.survey.findMany.mockResolvedValue([])
      mockDb.survey.count.mockResolvedValue(0)

      const { req } = createMocks({
        method: 'GET',
        url: '/api/surveys?page=2&limit=5',
      })

      const response = await GET(req as any)

      expect(mockDb.survey.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 5, // (page - 1) * limit = (2 - 1) * 5
          take: 5,
        })
      )
    })

    it('filters active surveys by default', async () => {
      mockValidateSession.mockResolvedValue({
        valid: true,
        user: { id: 'user1', name: 'Test User', email: 'test@example.com', role: 'CUSTOMER' },
        error: null,
      })

      mockDb.survey.findMany.mockResolvedValue([])
      mockDb.survey.count.mockResolvedValue(0)

      const { req } = createMocks({
        method: 'GET',
        url: '/api/surveys',
      })

      await GET(req as any)

      expect(mockDb.survey.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            isActive: true,
            startDate: { lte: expect.any(Date) },
            OR: [
              { endDate: null },
              { endDate: { gte: expect.any(Date) } },
            ],
          }),
        })
      )
    })

    it('handles database errors gracefully', async () => {
      mockValidateSession.mockResolvedValue({
        valid: true,
        user: { id: 'user1', name: 'Test User', email: 'test@example.com', role: 'CUSTOMER' },
        error: null,
      })

      mockDb.survey.findMany.mockRejectedValue(new Error('Database error'))

      const { req } = createMocks({
        method: 'GET',
        url: '/api/surveys',
      })

      const response = await GET(req as any)
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.success).toBe(false)
      expect(data.error.message).toBe('アンケート一覧の取得中にエラーが発生しました')
    })
  })
})