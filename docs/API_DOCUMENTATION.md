# API ドキュメント

牛乳屋さん顧客ポータルのAPI仕様書です。

## 📋 目次

1. [認証](#認証)
2. [アンケートAPI](#アンケートapi)
3. [キャンペーンAPI](#キャンペーンapi)
4. [注文管理API](#注文管理api)
5. [申し込みAPI](#申し込みapi)
6. [LINE連携API](#line連携api)
7. [管理者API](#管理者api)
8. [エラーレスポンス](#エラーレスポンス)

## 🔐 認証

### 認証方式
- NextAuth.js セッションベース認証
- Cookie による認証状態管理

### 認証が必要なエンドポイント
- `/api/surveys/*` - アンケート関連
- `/api/campaigns/*` - キャンペーン関連
- `/api/orders/*` - 注文関連
- `/api/admin/*` - 管理者専用

### 権限レベル
- **CUSTOMER**: 一般顧客
- **ADMIN**: 管理者

## 📝 アンケートAPI

### GET /api/surveys
利用可能なアンケート一覧を取得

**認証**: 必要（CUSTOMER以上）

**クエリパラメータ**:
- `page`: ページ番号（デフォルト: 1）
- `limit`: 1ページあたりの件数（デフォルト: 10）
- `status`: フィルター（active/all、デフォルト: active）

**レスポンス例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "survey123",
      "title": "満足度調査",
      "description": "サービスの満足度をお聞かせください",
      "questionCount": 5,
      "hasResponded": false,
      "endDate": "2024-12-31T23:59:59Z"
    }
  ],
  "message": "アンケート一覧を取得しました"
}
```

### GET /api/surveys/[id]
特定のアンケート詳細を取得

**認証**: 必要（CUSTOMER以上）

**レスポンス例**:
```json
{
  "success": true,
  "data": {
    "id": "survey123",
    "title": "満足度調査",
    "questions": [
      {
        "id": "q1",
        "question": "満足度を教えてください",
        "type": "RADIO",
        "options": ["とても満足", "満足", "普通", "不満"],
        "isRequired": true
      }
    ]
  }
}
```

### POST /api/surveys/[id]/responses
アンケート回答を送信

**認証**: 必要（CUSTOMER以上）

**リクエストボディ**:
```json
{
  "responses": {
    "q1": "満足",
    "q2": ["選択肢1", "選択肢2"],
    "q3": 4
  }
}
```## 🎯 キャン
ペーンAPI

### GET /api/campaigns
実施中キャンペーン一覧を取得

**認証**: 必要（CUSTOMER以上）

**レスポンス例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "campaign123",
      "title": "春のキャンペーン",
      "description": "特別価格でご提供",
      "startDate": "2024-03-01T00:00:00Z",
      "endDate": "2024-03-31T23:59:59Z",
      "hasApplied": false
    }
  ]
}
```

### POST /api/campaigns/[id]/apply
キャンペーンに申し込み

**認証**: 必要（CUSTOMER以上）

**レスポンス例**:
```json
{
  "success": true,
  "message": "キャンペーンに申し込みました"
}
```

## 📦 注文管理API

### GET /api/orders/current
現在の配達設定を取得

**認証**: 必要（CUSTOMER以上）

**レスポンス例**:
```json
{
  "success": true,
  "data": {
    "id": "order123",
    "deliveryFrequency": "毎日",
    "orderItems": [
      {
        "product": {
          "name": "牛乳",
          "unit": "本"
        },
        "quantity": 2
      }
    ]
  }
}
```

### PUT /api/orders/quantity
配達数量を変更

**認証**: 必要（CUSTOMER以上）

**リクエストボディ**:
```json
{
  "orderItems": [
    {
      "productId": "product123",
      "quantity": 3
    }
  ]
}
```

### POST /api/orders/holidays
お休み設定を追加

**認証**: 必要（CUSTOMER以上）

**リクエストボディ**:
```json
{
  "startDate": "2024-04-01",
  "endDate": "2024-04-07",
  "reason": "旅行のため"
}
```

## 📋 申し込みAPI

### POST /api/applications
新規申し込みを送信

**認証**: 不要

**リクエストボディ**:
```json
{
  "name": "田中太郎",
  "email": "tanaka@example.com",
  "phone": "090-1234-5678",
  "address": "東京都渋谷区...",
  "deliveryFrequency": "毎日",
  "products": [
    {
      "productId": "product123",
      "quantity": 2
    }
  ]
}
```

## 📱 LINE連携API

### POST /api/line/webhook
LINE Webhook エンドポイント

**認証**: LINE署名検証

### POST /api/line/link-account
アカウント連携

**認証**: 必要（CUSTOMER以上）

**リクエストボディ**:
```json
{
  "lineUserId": "U1234567890abcdef"
}
```

### POST /api/line/broadcast
一斉配信（管理者専用）

**認証**: 必要（ADMIN）

**リクエストボディ**:
```json
{
  "message": "配信メッセージ"
}
```

## 👨‍💼 管理者API

### GET /api/admin/dashboard/stats
ダッシュボード統計を取得

**認証**: 必要（ADMIN）

**レスポンス例**:
```json
{
  "success": true,
  "data": {
    "surveys": {
      "total": 10,
      "active": 3,
      "totalResponses": 150
    },
    "campaigns": {
      "total": 5,
      "active": 2,
      "totalApplications": 80
    }
  }
}
```

### GET /api/admin/surveys/[id]/responses
アンケート回答データを取得

**認証**: 必要（ADMIN）

**クエリパラメータ**:
- `format`: レスポンス形式（json/csv）

## ❌ エラーレスポンス

### エラー形式
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "エラーメッセージ"
  }
}
```

### エラーコード一覧

| コード | HTTPステータス | 説明 |
|--------|----------------|------|
| UNAUTHORIZED | 401 | 認証が必要 |
| FORBIDDEN | 403 | 権限不足 |
| NOT_FOUND | 404 | リソースが見つからない |
| VALIDATION_ERROR | 400 | バリデーションエラー |
| RATE_LIMIT_EXCEEDED | 429 | レート制限超過 |
| INTERNAL_ERROR | 500 | サーバー内部エラー |

### レート制限

| エンドポイント | 制限 |
|----------------|------|
| 認証API | 15分間に5回 |
| 一般API | 15分間に100回 |
| 管理者API | 15分間に200回 |
| Webhook | 1分間に1000回 |

---

**最終更新**: 2024年12月  
**バージョン**: 1.0