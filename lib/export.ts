// 共通エクスポートユーティリティ

export interface ExportColumn {
  key: string
  label: string
  format?: (value: any) => string
}

export interface ExportOptions {
  filename: string
  columns: ExportColumn[]
  data: any[]
}

// CSV生成関数
export function generateCSV(options: ExportOptions): string {
  const { columns, data } = options

  // ヘッダー行を作成
  const headers = columns.map(col => col.label)

  // データ行を作成
  const rows = data.map(item => {
    return columns.map(col => {
      let value = getNestedValue(item, col.key)
      
      // フォーマット関数が指定されている場合は適用
      if (col.format && value !== null && value !== undefined) {
        value = col.format(value)
      }
      
      // null/undefinedの場合は空文字
      if (value === null || value === undefined) {
        value = ''
      }
      
      // 配列の場合はセミコロンで結合
      if (Array.isArray(value)) {
        value = value.join('; ')
      }
      
      // 文字列化
      value = String(value)
      
      // CSVエスケープ（カンマやダブルクォートを含む場合）
      if (value.includes(',') || value.includes('"') || value.includes('\n')) {
        value = `"${value.replace(/"/g, '""')}"`
      }
      
      return value
    })
  })

  // CSV文字列を構築
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n')

  // BOM付きUTF-8で返す（Excelでの文字化け防止）
  return '\uFEFF' + csvContent
}

// ネストしたオブジェクトから値を取得
function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : null
  }, obj)
}

// 日付フォーマット関数
export function formatDate(date: Date | string | null): string {
  if (!date) return ''
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('ja-JP')
}

// 日時フォーマット関数
export function formatDateTime(date: Date | string | null): string {
  if (!date) return ''
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleString('ja-JP')
}

// ステータスフォーマット関数
export function formatStatus(status: string): string {
  const statusMap: Record<string, string> = {
    'PENDING': '待機中',
    'APPROVED': '承認済み',
    'REJECTED': '却下',
    'ACTIVE': 'アクティブ',
    'INACTIVE': '非アクティブ',
    'TEXT': 'テキスト',
    'RADIO': 'ラジオボタン',
    'CHECKBOX': 'チェックボックス',
    'RATING': '評価'
  }
  return statusMap[status] || status
}

// ブール値フォーマット関数
export function formatBoolean(value: boolean | null): string {
  if (value === null || value === undefined) return ''
  return value ? 'はい' : 'いいえ'
}

// アンケート回答データのエクスポート用カラム定義
export const surveyResponseColumns: ExportColumn[] = [
  { key: 'id', label: '回答ID' },
  { key: 'user.name', label: 'ユーザー名' },
  { key: 'user.email', label: 'メールアドレス' },
  { key: 'createdAt', label: '回答日時', format: formatDateTime },
  { key: 'survey.title', label: 'アンケートタイトル' }
]

// キャンペーン申し込みデータのエクスポート用カラム定義
export const campaignApplicationColumns: ExportColumn[] = [
  { key: 'id', label: '申し込みID' },
  { key: 'user.name', label: 'ユーザー名' },
  { key: 'user.email', label: 'メールアドレス' },
  { key: 'user.phone', label: '電話番号' },
  { key: 'campaign.title', label: 'キャンペーン名' },
  { key: 'createdAt', label: '申し込み日時', format: formatDateTime }
]

// 新規申し込みデータのエクスポート用カラム定義
export const applicationColumns: ExportColumn[] = [
  { key: 'id', label: '申し込みID' },
  { key: 'name', label: '氏名' },
  { key: 'email', label: 'メールアドレス' },
  { key: 'phone', label: '電話番号' },
  { key: 'address', label: '住所' },
  { key: 'deliveryFrequency', label: '配達頻度' },
  { key: 'status', label: 'ステータス', format: formatStatus },
  { key: 'createdAt', label: '申し込み日時', format: formatDateTime },
  { key: 'updatedAt', label: '更新日時', format: formatDateTime },
  { key: 'adminNotes', label: '管理者メモ' }
]

// Response オブジェクトを作成してCSVファイルを返す
export function createCSVResponse(options: ExportOptions): Response {
  const csvContent = generateCSV(options)
  
  return new Response(csvContent, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${options.filename}"`
    }
  })
}