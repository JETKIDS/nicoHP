describe('アンケート機能', () => {
  beforeEach(() => {
    cy.cleanupDatabase()
    cy.createTestUser({
      name: 'テストユーザー',
      email: 'test@example.com',
      password: 'TestPassword123!'
    })
    
    // テスト用アンケートを作成
    cy.request({
      method: 'POST',
      url: '/api/test/create-survey',
      body: {
        title: 'テストアンケート',
        description: 'これはテスト用のアンケートです',
        questions: [
          {
            question: 'お名前を教えてください',
            type: 'TEXT',
            isRequired: true
          },
          {
            question: '満足度を教えてください',
            type: 'RADIO',
            options: ['とても満足', '満足', '普通', '不満', 'とても不満'],
            isRequired: true
          },
          {
            question: '改善点があれば教えてください（複数選択可）',
            type: 'CHECKBOX',
            options: ['価格', '品質', '配送', 'サポート'],
            isRequired: false
          },
          {
            question: '総合評価をお聞かせください',
            type: 'RATING',
            isRequired: true
          }
        ]
      }
    })
  })

  it('アンケート一覧が表示される', () => {
    cy.login('test@example.com', 'TestPassword123!')
    cy.visit('/dashboard/surveys')
    
    cy.contains('アンケート').should('be.visible')
    cy.contains('テストアンケート').should('be.visible')
    cy.contains('これはテスト用のアンケートです').should('be.visible')
  })

  it('アンケートに回答できる', () => {
    cy.login('test@example.com', 'TestPassword123!')
    cy.visit('/dashboard/surveys')
    
    // アンケート詳細ページに移動
    cy.contains('回答する').click()
    cy.url().should('include', '/surveys/')
    
    // 質問に回答
    cy.get('[data-testid="question-0"]').within(() => {
      cy.get('textarea').type('テストユーザー')
    })
    
    cy.get('[data-testid="question-1"]').within(() => {
      cy.contains('満足').click()
    })
    
    cy.get('[data-testid="question-2"]').within(() => {
      cy.contains('品質').click()
      cy.contains('配送').click()
    })
    
    cy.get('[data-testid="question-3"]').within(() => {
      cy.get('[data-rating="4"]').click()
    })
    
    // 回答送信
    cy.get('[data-testid="submit-button"]').click()
    
    // 完了メッセージの確認
    cy.contains('回答完了').should('be.visible')
    cy.contains('アンケートの回答を送信しました').should('be.visible')
  })

  it('必須項目が未入力の場合エラーが表示される', () => {
    cy.login('test@example.com', 'TestPassword123!')
    cy.visit('/dashboard/surveys')
    
    cy.contains('回答する').click()
    
    // 必須項目を空のまま送信
    cy.get('[data-testid="submit-button"]').click()
    
    // バリデーションエラーの確認
    cy.contains('回答は必須です').should('be.visible')
  })

  it('回答済みアンケートは再回答できない', () => {
    cy.login('test@example.com', 'TestPassword123!')
    
    // 先にアンケートに回答
    cy.visit('/dashboard/surveys')
    cy.contains('回答する').click()
    
    cy.get('[data-testid="question-0"] textarea').type('テストユーザー')
    cy.get('[data-testid="question-1"]').contains('満足').click()
    cy.get('[data-testid="question-3"] [data-rating="4"]').click()
    cy.get('[data-testid="submit-button"]').click()
    
    // アンケート一覧に戻る
    cy.contains('アンケート一覧に戻る').click()
    
    // 回答済み表示の確認
    cy.contains('回答済み').should('be.visible')
    cy.contains('回答を確認').should('be.visible')
    cy.contains('回答する').should('not.exist')
  })

  describe('レスポンシブデザイン', () => {
    it('モバイルでアンケートフォームが正しく表示される', () => {
      cy.setMobileViewport()
      cy.login('test@example.com', 'TestPassword123!')
      cy.visit('/dashboard/surveys')
      
      cy.contains('回答する').click()
      
      // モバイルでのフォーム表示確認
      cy.get('[data-testid="question-0"]').should('be.visible')
      cy.get('[data-testid="question-1"]').should('be.visible')
      cy.get('[data-testid="submit-button"]').should('be.visible')
    })

    it('タブレットでアンケート一覧が正しく表示される', () => {
      cy.setTabletViewport()
      cy.login('test@example.com', 'TestPassword123!')
      cy.visit('/dashboard/surveys')
      
      cy.contains('テストアンケート').should('be.visible')
      cy.contains('回答する').should('be.visible')
    })
  })
})