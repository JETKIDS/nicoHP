# デプロイメントガイド

牛乳屋さん顧客ポータルのデプロイメント手順です。

## 🚀 Vercelデプロイ

### 1. Vercelアカウント準備
1. [Vercel](https://vercel.com)にアカウント作成
2. GitHubアカウントと連携

### 2. プロジェクトのインポート
1. Vercelダッシュボードで「New Project」をクリック
2. GitHubリポジトリ `JETKIDS/nicoHP` を選択
3. 「Import」をクリック

### 3. 環境変数の設定
Vercelの環境変数設定で以下を追加：

#### 必須環境変数
```
DATABASE_URL=postgresql://username:password@host:5432/database
NEXTAUTH_URL=https://your-domain.vercel.app
NEXTAUTH_SECRET=your-secret-key-32-characters-long
```

#### LINE連携（オプション）
```
LINE_CHANNEL_ACCESS_TOKEN=your-line-channel-access-token
LINE_CHANNEL_SECRET=your-line-channel-secret
```

#### メール設定（オプション）
```
EMAIL_FROM=noreply@yourdomain.com
EMAIL_SERVER_HOST=smtp.gmail.com
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER=your-email@gmail.com
EMAIL_SERVER_PASSWORD=your-app-password
```

### 4. データベースセットアップ

#### Vercel Postgres使用の場合
1. Vercelダッシュボードで「Storage」タブ
2. 「Create Database」→「Postgres」を選択
3. データベース作成後、接続情報を環境変数に設定

#### 外部PostgreSQL使用の場合
1. PostgreSQLデータベースを準備
2. 接続URLを`DATABASE_URL`に設定

### 5. デプロイ実行
1. 「Deploy」ボタンをクリック
2. ビルドとデプロイが自動実行されます

### 6. データベース初期化
デプロイ後、以下のコマンドを実行：

```bash
# Prismaマイグレーション実行
npx prisma migrate deploy

# 初期データ投入（必要に応じて）
npx prisma db seed
```

## 🔧 手動デプロイ

### 前提条件
- Node.js 18.0以上
- PostgreSQLデータベース

### 1. 依存関係インストール
```bash
npm install
```

### 2. 環境変数設定
`.env.local`ファイルを作成し、必要な環境変数を設定

### 3. データベースセットアップ
```bash
npx prisma generate
npx prisma migrate deploy
```

### 4. ビルド
```bash
npm run build
```

### 5. 起動
```bash
npm start
```

## 📊 本番環境チェックリスト

### セキュリティ
- [ ] HTTPS設定完了
- [ ] 環境変数の適切な設定
- [ ] データベース接続の暗号化
- [ ] セキュリティヘッダーの確認

### パフォーマンス
- [ ] 画像最適化の確認
- [ ] キャッシュ設定の確認
- [ ] CDN設定（必要に応じて）

### 機能テスト
- [ ] 認証機能の動作確認
- [ ] 全ページの表示確認
- [ ] API エンドポイントの動作確認
- [ ] レスポンシブデザインの確認

### LINE連携（設定した場合）
- [ ] Webhook URLの設定
- [ ] メッセージ送信テスト
- [ ] アカウント連携テスト

### 監視・ログ
- [ ] エラーログの確認
- [ ] パフォーマンス監視の設定
- [ ] アラート設定

## 🔄 継続的デプロイ

### GitHub Actions（オプション）
自動テスト・デプロイのためのワークフロー設定

### 更新手順
1. 開発ブランチで変更
2. プルリクエスト作成
3. レビュー・承認
4. メインブランチにマージ
5. 自動デプロイ実行

## 🆘 トラブルシューティング

### よくある問題

#### ビルドエラー
- TypeScriptエラーの確認
- 依存関係の確認
- 環境変数の確認

#### データベース接続エラー
- 接続URLの確認
- ネットワーク設定の確認
- 認証情報の確認

#### LINE連携エラー
- Webhook URLの確認
- アクセストークンの確認
- 署名検証の確認

### ログ確認
```bash
# Vercelログ確認
vercel logs

# 本番環境ログ確認
npm run logs
```

## 📞 サポート

問題が解決しない場合：
1. ログファイルの確認
2. 環境変数の再確認
3. 開発チームへの連絡

---

**最終更新**: 2024年12月  
**対象バージョン**: 1.0