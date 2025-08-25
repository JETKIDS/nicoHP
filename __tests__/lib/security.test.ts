import { 
  sanitizeInput, 
  validateSQLInput, 
  escapeHtml, 
  validatePasswordStrength,
  checkRateLimit 
} from '@/lib/security'

describe('Security Utils', () => {
  describe('sanitizeInput', () => {
    it('removes HTML tags', () => {
      const input = '<script>alert("xss")</script>Hello'
      const result = sanitizeInput(input)
      expect(result).toBe('alert("xss")Hello')
    })

    it('removes JavaScript protocols', () => {
      const input = 'javascript:alert("xss")'
      const result = sanitizeInput(input)
      expect(result).toBe('alert("xss")')
    })

    it('removes event handlers', () => {
      const input = 'onclick=alert("xss") Hello'
      const result = sanitizeInput(input)
      expect(result).toBe('Hello')
    })

    it('trims whitespace', () => {
      const input = '  Hello World  '
      const result = sanitizeInput(input)
      expect(result).toBe('Hello World')
    })
  })

  describe('validateSQLInput', () => {
    it('rejects SQL injection attempts', () => {
      const maliciousInputs = [
        "'; DROP TABLE users; --",
        "1 OR 1=1",
        "UNION SELECT * FROM users",
        "/* comment */ SELECT",
        "admin'--"
      ]

      maliciousInputs.forEach(input => {
        expect(validateSQLInput(input)).toBe(false)
      })
    })

    it('accepts safe inputs', () => {
      const safeInputs = [
        'normal text',
        'user@example.com',
        '123456',
        'Hello World!'
      ]

      safeInputs.forEach(input => {
        expect(validateSQLInput(input)).toBe(true)
      })
    })
  })

  describe('escapeHtml', () => {
    it('escapes HTML special characters', () => {
      const input = '<script>alert("xss")</script>'
      const result = escapeHtml(input)
      expect(result).toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;')
    })

    it('escapes ampersands', () => {
      const input = 'Tom & Jerry'
      const result = escapeHtml(input)
      expect(result).toBe('Tom &amp; Jerry')
    })

    it('escapes quotes', () => {
      const input = `He said "Hello" and 'Goodbye'`
      const result = escapeHtml(input)
      expect(result).toBe('He said &quot;Hello&quot; and &#039;Goodbye&#039;')
    })
  })

  describe('validatePasswordStrength', () => {
    it('validates strong password', () => {
      const result = validatePasswordStrength('StrongP@ssw0rd!')
      expect(result.isValid).toBe(true)
      expect(result.score).toBeGreaterThanOrEqual(4)
      expect(result.feedback).toHaveLength(0)
    })

    it('rejects weak password', () => {
      const result = validatePasswordStrength('weak')
      expect(result.isValid).toBe(false)
      expect(result.score).toBeLessThan(4)
      expect(result.feedback.length).toBeGreaterThan(0)
    })

    it('provides specific feedback', () => {
      const result = validatePasswordStrength('password')
      expect(result.feedback).toContain('大文字を含めてください')
      expect(result.feedback).toContain('数字を含めてください')
      expect(result.feedback).toContain('特殊文字を含めてください')
      expect(result.feedback).toContain('一般的すぎるパスワードです')
    })

    it('checks minimum length', () => {
      const result = validatePasswordStrength('Abc1!')
      expect(result.feedback).toContain('8文字以上にしてください')
    })
  })

  describe('checkRateLimit', () => {
    beforeEach(() => {
      // レート制限ストアをクリア
      jest.clearAllMocks()
    })

    it('allows requests within limit', () => {
      const result = checkRateLimit('test-ip', 10, 60000)
      expect(result.allowed).toBe(true)
      expect(result.remaining).toBe(9)
    })

    it('blocks requests over limit', () => {
      // 制限を超えるまでリクエストを送信
      for (let i = 0; i < 10; i++) {
        checkRateLimit('test-ip-2', 10, 60000)
      }
      
      const result = checkRateLimit('test-ip-2', 10, 60000)
      expect(result.allowed).toBe(false)
      expect(result.remaining).toBe(0)
    })

    it('resets after time window', () => {
      // 制限に達する
      for (let i = 0; i < 10; i++) {
        checkRateLimit('test-ip-3', 10, 1) // 1ms window
      }
      
      // 時間を待つ
      return new Promise(resolve => {
        setTimeout(() => {
          const result = checkRateLimit('test-ip-3', 10, 60000)
          expect(result.allowed).toBe(true)
          resolve(undefined)
        }, 2)
      })
    })
  })
})