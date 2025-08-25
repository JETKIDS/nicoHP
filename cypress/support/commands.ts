/// <reference types="cypress" />

// カスタムコマンドの型定義
declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * ユーザーとしてログインする
       */
      login(email: string, password: string): Chainable<void>
      
      /**
       * 管理者としてログインする
       */
      loginAsAdmin(email?: string, password?: string): Chainable<void>
      
      /**
       * テストユーザーを作成する
       */
      createTestUser(userData: {
        name: string
        email: string
        password: string
        role?: 'CUSTOMER' | 'ADMIN'
      }): Chainable<void>
      
      /**
       * データベースをクリーンアップする
       */
      cleanupDatabase(): Chainable<void>
      
      /**
       * レスポンシブテスト用のビューポート設定
       */
      setMobileViewport(): Chainable<void>
      setTabletViewport(): Chainable<void>
      setDesktopViewport(): Chainable<void>
    }
  }
}

// ログインコマンド
Cypress.Commands.add('login', (email: string, password: string) => {
  cy.session([email, password], () => {
    cy.visit('/login')
    cy.get('[data-testid="email-input"]').type(email)
    cy.get('[data-testid="password-input"]').type(password)
    cy.get('[data-testid="login-button"]').click()
    cy.url().should('include', '/dashboard')
  })
})

// 管理者ログインコマンド
Cypress.Commands.add('loginAsAdmin', (
  email: string = 'admin@example.com',
  password: string = 'AdminPassword123!'
) => {
  cy.login(email, password)
})

// テストユーザー作成コマンド
Cypress.Commands.add('createTestUser', (userData) => {
  cy.request({
    method: 'POST',
    url: '/api/test/create-user',
    body: userData,
    failOnStatusCode: false
  })
})

// データベースクリーンアップコマンド
Cypress.Commands.add('cleanupDatabase', () => {
  cy.request({
    method: 'POST',
    url: '/api/test/cleanup',
    failOnStatusCode: false
  })
})

// レスポンシブテスト用ビューポート設定
Cypress.Commands.add('setMobileViewport', () => {
  cy.viewport(375, 667) // iPhone SE
})

Cypress.Commands.add('setTabletViewport', () => {
  cy.viewport(768, 1024) // iPad
})

Cypress.Commands.add('setDesktopViewport', () => {
  cy.viewport(1280, 720) // Desktop
})

// エラーハンドリング
Cypress.on('uncaught:exception', (err, runnable) => {
  // Next.js の hydration エラーを無視
  if (err.message.includes('Hydration failed')) {
    return false
  }
  // その他のエラーは通常通り処理
  return true
})