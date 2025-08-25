import crypto from 'crypto'

// LINE Messaging API設定
const LINE_CHANNEL_ACCESS_TOKEN = process.env.LINE_CHANNEL_ACCESS_TOKEN
const LINE_CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET
const BASE_URL = process.env.NEXTAUTH_URL || 'http://localhost:3000'

// LINE APIのベースURL
const LINE_API_BASE = 'https://api.line.me/v2/bot'

// Webhook署名検証
export function verifyLineSignature(body: string, signature: string): boolean {
  if (!LINE_CHANNEL_SECRET) {
    console.error('LINE_CHANNEL_SECRET is not set')
    return false
  }

  const hash = crypto
    .createHmac('sha256', LINE_CHANNEL_SECRET)
    .update(body)
    .digest('base64')

  return signature === hash
}

// LINE APIリクエスト用のヘッダー
function getLineHeaders() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${LINE_CHANNEL_ACCESS_TOKEN}`
  }
}

// プッシュメッセージ送信
export async function sendLineMessage(userId: string, message: string) {
  if (!LINE_CHANNEL_ACCESS_TOKEN) {
    throw new Error('LINE_CHANNEL_ACCESS_TOKEN is not set')
  }

  const response = await fetch(`${LINE_API_BASE}/message/push`, {
    method: 'POST',
    headers: getLineHeaders(),
    body: JSON.stringify({
      to: userId,
      messages: [
        {
          type: 'text',
          text: message
        }
      ]
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`LINE API error: ${error}`)
  }

  return response.json()
}

// リッチメッセージ送信
export async function sendLineRichMessage(
  userId: string, 
  title: string, 
  text: string, 
  actions: Array<{
    type: 'uri' | 'postback'
    label: string
    uri?: string
    data?: string
  }>
) {
  if (!LINE_CHANNEL_ACCESS_TOKEN) {
    throw new Error('LINE_CHANNEL_ACCESS_TOKEN is not set')
  }

  const response = await fetch(`${LINE_API_BASE}/message/push`, {
    method: 'POST',
    headers: getLineHeaders(),
    body: JSON.stringify({
      to: userId,
      messages: [
        {
          type: 'template',
          altText: title,
          template: {
            type: 'buttons',
            title,
            text,
            actions
          }
        }
      ]
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`LINE API error: ${error}`)
  }

  return response.json()
}

// 一斉配信
export async function broadcastLineMessage(message: string) {
  if (!LINE_CHANNEL_ACCESS_TOKEN) {
    throw new Error('LINE_CHANNEL_ACCESS_TOKEN is not set')
  }

  const response = await fetch(`${LINE_API_BASE}/message/broadcast`, {
    method: 'POST',
    headers: getLineHeaders(),
    body: JSON.stringify({
      messages: [
        {
          type: 'text',
          text: message
        }
      ]
    })
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`LINE API error: ${error}`)
  }

  return response.json()
}

// アカウント連携用のワンタイムトークン生成
export function generateLinkToken(): string {
  return crypto.randomBytes(32).toString('hex')
}

// 手続き完了通知メッセージのテンプレート
export function createProcedureCompletionMessage(
  type: 'quantity' | 'holiday' | 'campaign',
  details: string
): string {
  const typeLabels = {
    quantity: '数量変更',
    holiday: 'お休み手続き',
    campaign: 'キャンペーン申し込み'
  }

  return `【牛乳屋さん】${typeLabels[type]}完了

${details}

詳細はポータルサイトでご確認ください。
${BASE_URL}/dashboard

ご不明な点がございましたら、お気軽にお問い合わせください。`
}

// リッチメニュー用のアクション生成
export function createMenuActions() {
  return [
    {
      type: 'uri' as const,
      label: 'アンケート',
      uri: `${BASE_URL}/dashboard/surveys`
    },
    {
      type: 'uri' as const,
      label: 'キャンペーン',
      uri: `${BASE_URL}/dashboard/campaigns`
    },
    {
      type: 'uri' as const,
      label: '数量変更',
      uri: `${BASE_URL}/dashboard/quantity`
    },
    {
      type: 'uri' as const,
      label: 'お休み手続き',
      uri: `${BASE_URL}/dashboard/holidays`
    }
  ]
}