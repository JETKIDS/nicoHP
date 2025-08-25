import nodemailer from 'nodemailer'

// メール送信設定
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'localhost',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
})

// メール送信の基本設定
const defaultFromAddress = process.env.SMTP_FROM || 'noreply@dairy-portal.com'
const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'

// パスワードリセットメール送信
export async function sendPasswordResetEmail(
  to: string,
  name: string,
  resetToken: string
) {
  const resetUrl = `${baseUrl}/reset-password/confirm?token=${resetToken}`
  
  const mailOptions = {
    from: defaultFromAddress,
    to,
    subject: '【牛乳屋さん】パスワードリセットのご案内',
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
        <div style="background-color: #f8f9fa; padding: 20px; text-align: center;">
          <h1 style="color: #333; margin: 0;">牛乳屋さん</h1>
          <p style="color: #666; margin: 5px 0 0 0;">顧客ポータルサイト</p>
        </div>
        
        <div style="padding: 30px 20px;">
          <h2 style="color: #333; margin-bottom: 20px;">パスワードリセットのご案内</h2>
          
          <p>こんにちは、${name}様</p>
          
          <p>パスワードリセットのご依頼を承りました。</p>
          
          <p>下記のボタンをクリックして、新しいパスワードを設定してください。</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background-color: #007bff; color: white; padding: 12px 30px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;">
              パスワードを再設定する
            </a>
          </div>
          
          <p style="color: #666; font-size: 14px;">
            ボタンが機能しない場合は、下記のURLをコピーしてブラウザのアドレスバーに貼り付けてください：<br>
            <a href="${resetUrl}" style="color: #007bff;">${resetUrl}</a>
          </p>
          
          <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; 
                      border-radius: 5px; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #856404; font-size: 14px;">
              <strong>重要：</strong>このリンクは1時間で期限切れとなります。<br>
              パスワードリセットをご依頼されていない場合は、このメールを無視してください。
            </p>
          </div>
          
          <p style="color: #666; font-size: 14px;">
            ご不明な点がございましたら、お気軽にお問い合わせください。
          </p>
        </div>
        
        <div style="background-color: #f8f9fa; padding: 20px; text-align: center; 
                    color: #666; font-size: 12px;">
          <p style="margin: 0;">
            このメールは自動送信されています。返信はできません。<br>
            © 2024 牛乳屋さん. All rights reserved.
          </p>
        </div>
      </div>
    `,
    text: `
牛乳屋さん - パスワードリセットのご案内

こんにちは、${name}様

パスワードリセットのご依頼を承りました。

下記のURLにアクセスして、新しいパスワードを設定してください：
${resetUrl}

重要：このリンクは1時間で期限切れとなります。
パスワードリセットをご依頼されていない場合は、このメールを無視してください。

ご不明な点がございましたら、お気軽にお問い合わせください。

© 2024 牛乳屋さん. All rights reserved.
    `
  }
  
  await transporter.sendMail(mailOptions)
}

// 新規登録完了メール送信
export async function sendWelcomeEmail(
  to: string,
  name: string,
  temporaryPassword?: string
) {
  const loginUrl = `${baseUrl}/login`
  
  const mailOptions = {
    from: defaultFromAddress,
    to,
    subject: '【牛乳屋さん】アカウント作成完了のお知らせ',
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
        <div style="background-color: #f8f9fa; padding: 20px; text-align: center;">
          <h1 style="color: #333; margin: 0;">牛乳屋さん</h1>
          <p style="color: #666; margin: 5px 0 0 0;">顧客ポータルサイト</p>
        </div>
        
        <div style="padding: 30px 20px;">
          <h2 style="color: #333; margin-bottom: 20px;">アカウント作成完了のお知らせ</h2>
          
          <p>こんにちは、${name}様</p>
          
          <p>牛乳屋さん顧客ポータルサイトへのご登録ありがとうございます。</p>
          
          <p>アカウントの作成が完了いたしました。</p>
          
          ${temporaryPassword ? `
          <div style="background-color: #d4edda; border: 1px solid #c3e6cb; 
                      border-radius: 5px; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #155724;">
              <strong>ログイン情報：</strong><br>
              メールアドレス: ${to}<br>
              仮パスワード: ${temporaryPassword}
            </p>
          </div>
          
          <p style="color: #dc3545;">
            <strong>重要：</strong>初回ログイン後、必ずパスワードを変更してください。
          </p>
          ` : ''}
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${loginUrl}" 
               style="background-color: #28a745; color: white; padding: 12px 30px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;">
              ログインする
            </a>
          </div>
          
          <p>ポータルサイトでは以下のサービスをご利用いただけます：</p>
          <ul style="color: #666;">
            <li>アンケートへの回答</li>
            <li>キャンペーンへの申し込み</li>
            <li>配達数量の変更</li>
            <li>お休み手続き</li>
            <li>LINE連携</li>
          </ul>
          
          <p style="color: #666; font-size: 14px;">
            ご不明な点がございましたら、お気軽にお問い合わせください。
          </p>
        </div>
        
        <div style="background-color: #f8f9fa; padding: 20px; text-align: center; 
                    color: #666; font-size: 12px;">
          <p style="margin: 0;">
            このメールは自動送信されています。返信はできません。<br>
            © 2024 牛乳屋さん. All rights reserved.
          </p>
        </div>
      </div>
    `,
    text: `
牛乳屋さん - アカウント作成完了のお知らせ

こんにちは、${name}様

牛乳屋さん顧客ポータルサイトへのご登録ありがとうございます。
アカウントの作成が完了いたしました。

${temporaryPassword ? `
ログイン情報：
メールアドレス: ${to}
仮パスワード: ${temporaryPassword}

重要：初回ログイン後、必ずパスワードを変更してください。
` : ''}

ログインURL: ${loginUrl}

ポータルサイトでは以下のサービスをご利用いただけます：
- アンケートへの回答
- キャンペーンへの申し込み
- 配達数量の変更
- お休み手続き
- LINE連携

ご不明な点がございましたら、お気軽にお問い合わせください。

© 2024 牛乳屋さん. All rights reserved.
    `
  }
  
  await transporter.sendMail(mailOptions)
}

// 通知メール送信（汎用）
export async function sendNotificationEmail(
  to: string,
  subject: string,
  htmlContent: string,
  textContent: string
) {
  const mailOptions = {
    from: defaultFromAddress,
    to,
    subject: `【牛乳屋さん】${subject}`,
    html: htmlContent,
    text: textContent
  }
  
  await transporter.sendMail(mailOptions)
}

// キャンペーン申し込み完了メール送信
export async function sendCampaignApplicationEmail(
  to: string,
  name: string,
  campaignTitle: string
) {
  const dashboardUrl = `${baseUrl}/dashboard/campaigns`
  
  const mailOptions = {
    from: defaultFromAddress,
    to,
    subject: '【牛乳屋さん】キャンペーン申し込み完了のお知らせ',
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
        <div style="background-color: #f8f9fa; padding: 20px; text-align: center;">
          <h1 style="color: #333; margin: 0;">牛乳屋さん</h1>
          <p style="color: #666; margin: 5px 0 0 0;">顧客ポータルサイト</p>
        </div>
        
        <div style="padding: 30px 20px;">
          <h2 style="color: #333; margin-bottom: 20px;">キャンペーン申し込み完了</h2>
          
          <p>こんにちは、${name}様</p>
          
          <p>「${campaignTitle}」への申し込みが完了いたしました。</p>
          
          <div style="background-color: #d4edda; border: 1px solid #c3e6cb; 
                      border-radius: 5px; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #155724;">
              <strong>申し込み完了</strong><br>
              キャンペーン名: ${campaignTitle}<br>
              申し込み日時: ${new Date().toLocaleString('ja-JP')}
            </p>
          </div>
          
          <p>詳細については、後日ご連絡いたします。</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${dashboardUrl}" 
               style="background-color: #007bff; color: white; padding: 12px 30px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;">
              キャンペーン一覧を見る
            </a>
          </div>
          
          <p style="color: #666; font-size: 14px;">
            ご不明な点がございましたら、お気軽にお問い合わせください。
          </p>
        </div>
        
        <div style="background-color: #f8f9fa; padding: 20px; text-align: center; 
                    color: #666; font-size: 12px;">
          <p style="margin: 0;">
            このメールは自動送信されています。返信はできません。<br>
            © 2024 牛乳屋さん. All rights reserved.
          </p>
        </div>
      </div>
    `,
    text: `
牛乳屋さん - キャンペーン申し込み完了

こんにちは、${name}様

「${campaignTitle}」への申し込みが完了いたしました。

申し込み日時: ${new Date().toLocaleString('ja-JP')}

詳細については、後日ご連絡いたします。

キャンペーン一覧: ${dashboardUrl}

ご不明な点がございましたら、お気軽にお問い合わせください。

© 2024 牛乳屋さん. All rights reserved.
    `
  }
  
  await transporter.sendMail(mailOptions)
}

// お休み手続き完了メール送信
export async function sendHolidayConfirmationEmail(
  to: string,
  name: string,
  startDate: Date,
  endDate: Date,
  reason?: string
) {
  const dashboardUrl = `${baseUrl}/dashboard/holidays`
  const formatDate = (date: Date) => date.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short'
  })
  
  const mailOptions = {
    from: defaultFromAddress,
    to,
    subject: '【牛乳屋さん】お休み手続き完了のお知らせ',
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
        <div style="background-color: #f8f9fa; padding: 20px; text-align: center;">
          <h1 style="color: #333; margin: 0;">牛乳屋さん</h1>
          <p style="color: #666; margin: 5px 0 0 0;">顧客ポータルサイト</p>
        </div>
        
        <div style="padding: 30px 20px;">
          <h2 style="color: #333; margin-bottom: 20px;">お休み手続き完了</h2>
          
          <p>こんにちは、${name}様</p>
          
          <p>お休み手続きが完了いたしました。</p>
          
          <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; 
                      border-radius: 5px; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #856404;">
              <strong>お休み期間</strong><br>
              ${formatDate(startDate)} ～ ${formatDate(endDate)}
              ${reason ? `<br><br><strong>理由:</strong> ${reason}` : ''}
            </p>
          </div>
          
          <p>上記期間のお休みリクエストを受け付けました。</p>
          <p>配達管理システムで処理され次第、お休み期間が適用されます。</p>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${dashboardUrl}" 
               style="background-color: #007bff; color: white; padding: 12px 30px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;">
              お休み設定を確認する
            </a>
          </div>
          
          <p style="color: #666; font-size: 14px;">
            ご不明な点がございましたら、お気軽にお問い合わせください。
          </p>
        </div>
        
        <div style="background-color: #f8f9fa; padding: 20px; text-align: center; 
                    color: #666; font-size: 12px;">
          <p style="margin: 0;">
            このメールは自動送信されています。返信はできません。<br>
            © 2024 牛乳屋さん. All rights reserved.
          </p>
        </div>
      </div>
    `,
    text: `
牛乳屋さん - お休み手続き完了

こんにちは、${name}様

お休み手続きが完了いたしました。

お休み期間: ${formatDate(startDate)} ～ ${formatDate(endDate)}
${reason ? `理由: ${reason}` : ''}

上記期間のお休みリクエストを受け付けました。
配達管理システムで処理され次第、お休み期間が適用されます。

お休み設定確認: ${dashboardUrl}

ご不明な点がございましたら、お気軽にお問い合わせください。

© 2024 牛乳屋さん. All rights reserved.
    `
  }
  
  await transporter.sendMail(mailOptions)
}

// 新規申し込み確認メール送信
export async function sendApplicationConfirmationEmail(
  to: string,
  name: string,
  products: { name: string; quantity: number; unit: string }[],
  deliveryFrequency: string
) {
  const mailOptions = {
    from: defaultFromAddress,
    to,
    subject: '【牛乳屋さん】新規申し込み受付完了のお知らせ',
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
        <div style="background-color: #f8f9fa; padding: 20px; text-align: center;">
          <h1 style="color: #333; margin: 0;">牛乳屋さん</h1>
          <p style="color: #666; margin: 5px 0 0 0;">顧客ポータルサイト</p>
        </div>
        
        <div style="padding: 30px 20px;">
          <h2 style="color: #333; margin-bottom: 20px;">新規申し込み受付完了</h2>
          
          <p>こんにちは、${name}様</p>
          
          <p>牛乳配達サービスへの新規申し込みを受け付けました。</p>
          
          <div style="background-color: #f8f9fa; border: 1px solid #dee2e6; 
                      border-radius: 5px; padding: 15px; margin: 20px 0;">
            <h3 style="margin: 0 0 10px 0; color: #333;">申し込み内容</h3>
            <p style="margin: 5px 0;"><strong>お名前:</strong> ${name}</p>
            <p style="margin: 5px 0;"><strong>配達頻度:</strong> ${deliveryFrequency}</p>
            <div style="margin: 10px 0;">
              <strong>商品:</strong>
              <ul style="margin: 5px 0; padding-left: 20px;">
                ${products.map(product => 
                  `<li>${product.name} ${product.quantity}${product.unit}</li>`
                ).join('')}
              </ul>
            </div>
          </div>
          
          <p>管理者による審査後、承認・却下のご連絡をいたします。</p>
          <p>承認された場合は、アカウント情報をお送りいたします。</p>
          
          <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; 
                      border-radius: 5px; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #856404; font-size: 14px;">
              <strong>お知らせ:</strong><br>
              審査には数日お時間をいただく場合がございます。<br>
              お急ぎの場合は、お電話でお問い合わせください。
            </p>
          </div>
          
          <p style="color: #666; font-size: 14px;">
            ご不明な点がございましたら、お気軽にお問い合わせください。
          </p>
        </div>
        
        <div style="background-color: #f8f9fa; padding: 20px; text-align: center; 
                    color: #666; font-size: 12px;">
          <p style="margin: 0;">
            このメールは自動送信されています。返信はできません。<br>
            © 2024 牛乳屋さん. All rights reserved.
          </p>
        </div>
      </div>
    `,
    text: `
牛乳屋さん - 新規申し込み受付完了

こんにちは、${name}様

牛乳配達サービスへの新規申し込みを受け付けました。

申し込み内容:
お名前: ${name}
配達頻度: ${deliveryFrequency}
商品: ${products.map(p => `${p.name} ${p.quantity}${p.unit}`).join(', ')}

管理者による審査後、承認・却下のご連絡をいたします。
承認された場合は、アカウント情報をお送りいたします。

審査には数日お時間をいただく場合がございます。
お急ぎの場合は、お電話でお問い合わせください。

ご不明な点がございましたら、お気軽にお問い合わせください。

© 2024 牛乳屋さん. All rights reserved.
    `
  }
  
  await transporter.sendMail(mailOptions)
}

// アカウント承認メール送信
export async function sendApplicationApprovalEmail(
  to: string,
  name: string,
  temporaryPassword: string
) {
  const loginUrl = `${baseUrl}/login`
  
  const mailOptions = {
    from: defaultFromAddress,
    to,
    subject: '【牛乳屋さん】申し込み承認・アカウント作成完了のお知らせ',
    html: `
      <div style="max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif;">
        <div style="background-color: #f8f9fa; padding: 20px; text-align: center;">
          <h1 style="color: #333; margin: 0;">牛乳屋さん</h1>
          <p style="color: #666; margin: 5px 0 0 0;">顧客ポータルサイト</p>
        </div>
        
        <div style="padding: 30px 20px;">
          <h2 style="color: #333; margin-bottom: 20px;">申し込み承認・アカウント作成完了</h2>
          
          <p>こんにちは、${name}様</p>
          
          <p>この度は牛乳配達サービスにお申し込みいただき、ありがとうございます。</p>
          <p>申し込み内容を審査した結果、承認いたしましたのでお知らせいたします。</p>
          
          <div style="background-color: #d4edda; border: 1px solid #c3e6cb; 
                      border-radius: 5px; padding: 15px; margin: 20px 0;">
            <h3 style="margin: 0 0 10px 0; color: #155724;">アカウント情報</h3>
            <p style="margin: 5px 0; color: #155724;">
              <strong>メールアドレス:</strong> ${to}<br>
              <strong>仮パスワード:</strong> ${temporaryPassword}
            </p>
          </div>
          
          <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; 
                      border-radius: 5px; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #856404; font-size: 14px;">
              <strong>重要:</strong><br>
              初回ログイン後、必ずパスワードを変更してください。<br>
              セキュリティのため、仮パスワードは他人に知られないよう注意してください。
            </p>
          </div>
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="${loginUrl}" 
               style="background-color: #28a745; color: white; padding: 12px 30px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;">
              ログインする
            </a>
          </div>
          
          <p>ポータルサイトでは以下のサービスをご利用いただけます：</p>
          <ul style="color: #666;">
            <li>アンケートへの回答</li>
            <li>キャンペーンへの申し込み</li>
            <li>配達数量の変更</li>
            <li>お休み手続き</li>
            <li>LINE連携</li>
          </ul>
          
          <p style="color: #666; font-size: 14px;">
            配達開始日については、別途ご連絡いたします。<br>
            ご不明な点がございましたら、お気軽にお問い合わせください。
          </p>
        </div>
        
        <div style="background-color: #f8f9fa; padding: 20px; text-align: center; 
                    color: #666; font-size: 12px;">
          <p style="margin: 0;">
            このメールは自動送信されています。返信はできません。<br>
            © 2024 牛乳屋さん. All rights reserved.
          </p>
        </div>
      </div>
    `,
    text: `
牛乳屋さん - 申し込み承認・アカウント作成完了

こんにちは、${name}様

この度は牛乳配達サービスにお申し込みいただき、ありがとうございます。
申し込み内容を審査した結果、承認いたしましたのでお知らせいたします。

アカウント情報:
メールアドレス: ${to}
仮パスワード: ${temporaryPassword}

重要: 初回ログイン後、必ずパスワードを変更してください。

ログインURL: ${loginUrl}

ポータルサイトでは以下のサービスをご利用いただけます：
- アンケートへの回答
- キャンペーンへの申し込み
- 配達数量の変更
- お休み手続き
- LINE連携

配達開始日については、別途ご連絡いたします。
ご不明な点がございましたら、お気軽にお問い合わせください。

© 2024 牛乳屋さん. All rights reserved.
    `
  }
  
  await transporter.sendMail(mailOptions)
}

// メール送信テスト用関数
export async function testEmailConnection() {
  try {
    await transporter.verify()
    return { success: true, message: 'メール送信設定が正常です' }
  } catch (error) {
    console.error('Email connection test failed:', error)
    return { success: false, message: 'メール送信設定に問題があります', error }
  }
}