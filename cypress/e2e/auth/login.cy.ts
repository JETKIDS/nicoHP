describe('ログイン機能', () => {
  beforeEach(() => {
    cy.cleanupDatabase()
    cy.createTestUser({
      name: 'テストユーザー',
      email: 'test@example.com',
      password: 'TestPassword123!'
    })
  })

  it('正常なログインができる', () => {
    cy.visit('/login')
    
    // ページタイトルの確認
    cy.contains('ログイン').should('be.visible')
    
    // フォーム入力
    cy.get('[data-testid="email-input"]').type('test@example.com')
    cy.get('[data-testid="password-input"]').type('TestPassword123!')
    cy.get('[data-testid="login-button"]').click()
    
    // ログイン成功後のリダイレクト確認
    cy.url().should('include', '/dashboard')
    cy.contains('ダッシュボード').should('be.visible')
  })

  it('無効なメールアドレスでエラーが表示される', () => {
    cy.visit('/login')
    
    cy.get('[data-testid="email-input"]').type('invalid-email')
    cy.get('[data-testid="password-input"]').type('password')
    cy.get('[data-testid="login-button"]').click()
    
    cy.contains('有効なメールアドレスを入力してください').should('be.visible')
  })

  it('間違ったパスワードでエラーが表示される', () => {
    cy.visit('/login')
    
    cy.get('[data-testid="email-input"]').type('test@example.com')
    cy.get('[data-testid="password-input"]').type('wrongpassword')
    cy.get('[data-testid="login-button"]').click()
    
    cy.contains('メールアドレスまたはパスワードが正しくありません').should('be.visible')
  })

  it('空のフィールドでバリデーションエラーが表示される', () => {
    cy.visit('/login')
    
    cy.get('[data-testid="login-button"]').click()
    
    cy.contains('メールアドレスを入力してください').should('be.visible')
    cy.contains('パスワードを入力してください').should('be.visible')
  })

  it('パスワードリセットリンクが機能する', () => {
    cy.visit('/login')
    
    cy.contains('パスワードを忘れた方').click()
    cy.url().should('include', '/reset-password')
  })

  it('新規登録リンクが機能する', () => {
    cy.visit('/login')
    
    cy.contains('新規登録').click()
    cy.url().should('include', '/register')
  })

  describe('レスポンシブデザイン', () => {
    it('モバイルでログインフォームが正しく表示される', () => {
      cy.setMobileViewport()
      cy.visit('/login')
      
      cy.get('[data-testid="email-input"]').should('be.visible')
      cy.get('[data-testid="password-input"]').should('be.visible')
      cy.get('[data-testid="login-button"]').should('be.visible')
      
      // モバイルでのフォーム幅確認
      cy.get('form').should('have.css', 'width').and('match', /\d+px/)
    })

    it('タブレットでログインフォームが正しく表示される', () => {
      cy.setTabletViewport()
      cy.visit('/login')
      
      cy.get('[data-testid="email-input"]').should('be.visible')
      cy.get('[data-testid="password-input"]').should('be.visible')
      cy.get('[data-testid="login-button"]').should('be.visible')
    })
  })
})