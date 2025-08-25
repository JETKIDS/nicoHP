import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { verifyLineSignature, sendLineRichMessage, createMenuActions } from '@/lib/line'
import { successResponse, errorResponse, serverErrorResponse } from '@/lib/api-response'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('x-line-signature')

    if (!signature) {
      return errorResponse('Missing LINE signature', 400)
    }

    // 署名検証
    if (!verifyLineSignature(body, signature)) {
      return errorResponse('Invalid LINE signature', 401)
    }

    const data = JSON.parse(body)
    const events = data.events || []

    for (const event of events) {
      await handleLineEvent(event)
    }

    return successResponse({ message: 'OK' })
  } catch (error) {
    console.error('LINE webhook error:', error)
    return serverErrorResponse()
  }
}

async function handleLineEvent(event: any) {
  const { type, source, message, postback } = event

  switch (type) {
    case 'message':
      await handleMessage(source, message)
      break
    case 'postback':
      await handlePostback(source, postback)
      break
    case 'follow':
      await handleFollow(source)
      break
    case 'unfollow':
      await handleUnfollow(source)
      break
    default:
      console.log('Unhandled event type:', type)
  }
}

async function handleMessage(source: any, message: any) {
  const userId = source.userId
  
  if (message.type === 'text') {
    const text = message.text.toLowerCase()
    
    // 簡単なキーワード応答
    if (text.includes('メニュー') || text.includes('手続き')) {
      await sendLineRichMessage(
        userId,
        '各種手続き',
        'ご利用になりたい手続きを選択してください',
        createMenuActions()
      )
    } else if (text.includes('連携') || text.includes('アカウント')) {
      const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
      await sendLineRichMessage(
        userId,
        'アカウント連携',
        'ポータルサイトのアカウントと連携してください',
        [
          {
            type: 'uri',
            label: 'アカウント連携',
            uri: `${baseUrl}/line/link?userId=${userId}`
          }
        ]
      )
    } else {
      // デフォルト応答
      await sendLineRichMessage(
        userId,
        '牛乳屋さんへようこそ',
        'ご用件をお選びください',
        [
          ...createMenuActions(),
          {
            type: 'postback',
            label: 'アカウント連携',
            data: 'action=link_account'
          }
        ]
      )
    }
  }
}

async function handlePostback(source: any, postback: any) {
  const userId = source.userId
  const data = postback.data
  
  if (data === 'action=link_account') {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    await sendLineRichMessage(
      userId,
      'アカウント連携',
      'ポータルサイトのアカウントと連携してください',
      [
        {
          type: 'uri',
          label: 'アカウント連携',
          uri: `${baseUrl}/line/link?userId=${userId}`
        }
      ]
    )
  }
}

async function handleFollow(source: any) {
  const userId = source.userId
  
  // フォロー時のウェルカムメッセージ
  await sendLineRichMessage(
    userId,
    '牛乳屋さんへようこそ！',
    'LINEから各種手続きが簡単にできます。まずはアカウント連携を行ってください。',
    [
      {
        type: 'postback',
        label: 'アカウント連携',
        data: 'action=link_account'
      },
      ...createMenuActions()
    ]
  )
}

async function handleUnfollow(source: any) {
  const userId = source.userId
  
  // ユーザーのLINE連携を解除
  try {
    await db.user.updateMany({
      where: { lineUserId: userId },
      data: { lineUserId: null }
    })
    console.log(`LINE unlink for user: ${userId}`)
  } catch (error) {
    console.error('Failed to unlink LINE user:', error)
  }
}