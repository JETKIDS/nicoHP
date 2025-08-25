# 牛乳屋さん顧客ポータル

牛乳配達サービスの顧客向けWebポータルサイトです。顧客がPCやスマートフォンから各種手続きを行えるシステムで、LINE連携機能も含まれています。

## 🚀 主な機能

### 顧客機能
- **アンケート回答**: 利用可能なアンケートへの回答
- **キャンペーン申し込み**: 実施中キャンペーンへの参加
- **数量変更**: 定期配達の牛乳数量の変更
- **お休み手続き**: 配達の一時停止設定
- **新規申し込み**: 新規顧客の配達サービス申し込み
- **LINE連携**: LINE公式アカウントとの連携で通知受信

### 管理者機能
- **統合ダッシュボード**: 全体統計の確認
- **アンケート管理**: アンケート作成・回答データ管理
- **キャンペーン管理**: キャンペーン作成・申し込み者管理
- **申し込み管理**: 新規申し込みの承認・却下
- **LINE配信**: 一斉配信メッセージの送信

## 🛠 技術スタック

### フロントエンド
- **Next.js 14** - React フレームワーク
- **TypeScript** - 型安全性
- **Tailwind CSS** - レスポンシブデザイン
- **React Hook Form** - フォーム管理
- **Zod** - バリデーション

### バックエンド
- **Next.js API Routes** - サーバーサイド
- **Prisma** - ORM
- **PostgreSQL** - データベース
- **NextAuth.js** - 認証

### 外部連携
- **LINE Messaging API** - LINE連携
- **Nodemailer** - メール送信

### デプロイメント
- **Vercel** - ホスティング
- **Vercel Postgres** - データベース

## 📋 セットアップ

### 前提条件
- Node.js 18.0以上
- npm または yarn
- PostgreSQL データベース

### インストール

1. リポジトリのクローン
```bash
git clone <repository-url>
cd dairy-customer-portal
```

2. 依存関係のインストール
```bash
npm install
```

3. 環境変数の設定
```bash
cp .env.example .env.local
```

`.env.local` ファイルを編集して必要な環境変数を設定してください。

4. データベースのセットアップ
```bash
# Prisma クライアントの生成
npm run db:generate

# データベースのマイグレーション
npm run db:migrate

# または開発環境でのプッシュ
npm run db:push
```

5. 開発サーバーの起動
```bash
npm run dev
```

http://localhost:3000 でアプリケーションにアクセスできます。

## 🔧 開発コマンド

### 基本コマンド
```bash
npm run dev          # 開発サーバー起動
npm run build        # 本番ビルド
npm run start        # 本番サーバー起動
npm run lint         # ESLint実行
npm run type-check   # TypeScript型チェック
```

### データベース
```bash
npm run db:generate  # Prisma クライアント生成
npm run db:push      # スキーマ変更をプッシュ
npm run db:migrate   # マイグレーション実行
npm run db:studio    # Prisma Studio起動
```

### テスト
```bash
npm run test         # 単体テスト実行
npm run test:watch   # テストウォッチモード
npm run test:coverage # カバレッジ付きテスト
npm run cypress:open # Cypress GUI起動
npm run test:e2e     # E2Eテスト実行
```

## 🌐 環境変数

### 必須環境変数

| 変数名 | 説明 | 例 |
|--------|------|-----|
| `DATABASE_URL` | PostgreSQL接続URL | `postgresql://user:pass@localhost:5432/db` |
| `NEXTAUTH_URL` | アプリケーションURL | `http://localhost:3000` |
| `NEXTAUTH_SECRET` | NextAuth.js秘密鍵 | `your-secret-key` |

### オプション環境変数

| 変数名 | 説明 | デフォルト |
|--------|------|-----------|
| `LINE_CHANNEL_ACCESS_TOKEN` | LINE APIアクセストークン | - |
| `LINE_CHANNEL_SECRET` | LINE APIシークレット | - |
| `EMAIL_SERVER_HOST` | SMTPサーバーホスト | - |
| `EMAIL_SERVER_USER` | SMTPユーザー名 | - |
| `EMAIL_SERVER_PASSWORD` | SMTPパスワード | - |

## 📱 LINE連携設定

1. LINE Developers コンソールでチャンネルを作成
2. Messaging API を有効化
3. Webhook URL を設定: `https://your-domain.com/api/line/webhook`
4. 環境変数に Channel Access Token と Channel Secret を設定

## 🔐 セキュリティ機能

- **認証**: NextAuth.js による安全な認証
- **認可**: ロールベースアクセス制御
- **レート制限**: API エンドポイントの制限
- **セキュリティヘッダー**: XSS、CSRF対策
- **入力検証**: Zod による厳格なバリデーション

## 📊 監視・分析

### パフォーマンス監視
- Web Vitals の測定
- バンドルサイズ分析
- レスポンス時間監視

### エラー追跡
- サーバーサイドエラーログ
- クライアントサイドエラー捕捉

## 🚀 デプロイメント

### Vercel デプロイ

1. Vercel アカウントでプロジェクトをインポート
2. 環境変数を設定
3. Vercel Postgres データベースを作成
4. 自動デプロイが実行されます

### 手動デプロイ

```bash
# ビルド
npm run build

# 本番サーバー起動
npm run start
```

## 📁 プロジェクト構造

```
/
├── app/                    # Next.js 14 app directory
│   ├── (auth)/            # 認証ページ
│   ├── (dashboard)/       # 顧客ダッシュボード
│   ├── (public)/          # 公開ページ
│   ├── admin/             # 管理者ページ
│   └── api/               # API ルート
├── components/            # React コンポーネント
│   ├── ui/               # 基本UIコンポーネント
│   ├── forms/            # フォームコンポーネント
│   ├── layout/           # レイアウトコンポーネント
│   └── features/         # 機能別コンポーネント
├── lib/                  # ユーティリティ関数
├── prisma/               # データベーススキーマ
├── __tests__/            # テストファイル
└── cypress/              # E2Eテスト
```

## 🤝 コントリビューション

1. フォークを作成
2. フィーチャーブランチを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'Add amazing feature'`)
4. ブランチにプッシュ (`git push origin feature/amazing-feature`)
5. プルリクエストを作成

## 📝 ライセンス

このプロジェクトは MIT ライセンスの下で公開されています。

## 🆘 サポート

問題や質問がある場合は、以下の方法でサポートを受けることができます：

- GitHub Issues でバグ報告や機能要求
- プロジェクトドキュメントの確認
- 開発チームへの直接連絡

## 📈 ロードマップ

### 今後の予定機能
- [ ] モバイルアプリ対応
- [ ] 多言語対応
- [ ] 高度な分析機能
- [ ] API の外部公開
- [ ] Webhook 機能の拡張

---

**開発チーム**: 牛乳屋さん開発チーム  
**最終更新**: 2024年12月