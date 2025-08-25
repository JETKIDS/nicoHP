import { 
  User, 
  Product, 
  Order, 
  OrderItem, 
  OrderHistory,
  Holiday, 
  Survey, 
  SurveyQuestion, 
  SurveyResponse, 
  SurveyAnswer,
  Campaign, 
  CampaignApplication,
  Application, 
  ApplicationProduct,
  UserRole,
  OrderStatus,
  QuestionType,
  ApplicationStatus
} from '@prisma/client'

// 基本型のエクスポート
export type {
  User,
  Product,
  Order,
  OrderItem,
  OrderHistory,
  Holiday,
  Survey,
  SurveyQuestion,
  SurveyResponse,
  SurveyAnswer,
  Campaign,
  CampaignApplication,
  Application,
  ApplicationProduct,
  UserRole,
  OrderStatus,
  QuestionType,
  ApplicationStatus
}

// 拡張型定義
export type UserWithOrders = User & {
  orders: Order[]
}

export type OrderWithItems = Order & {
  orderItems: (OrderItem & {
    product: Product
  })[]
  user: User
}

export type SurveyWithQuestions = Survey & {
  questions: SurveyQuestion[]
}

export type SurveyResponseWithAnswers = SurveyResponse & {
  answers: (SurveyAnswer & {
    question: SurveyQuestion
  })[]
  user: User
}

export type CampaignWithApplications = Campaign & {
  applications: (CampaignApplication & {
    user: User
  })[]
}

export type ApplicationWithProducts = Application & {
  products: (ApplicationProduct & {
    product: Product
  })[]
}

// フォーム用型定義
export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm {
  name: string
  email: string
  password: string
  confirmPassword: string
  phone?: string
  address?: string
}

export interface SurveyAnswerForm {
  questionId: string
  answer: string
}

export interface QuantityChangeForm {
  productId: string
  quantity: number
}

export interface HolidayForm {
  startDate: Date
  endDate: Date
  reason?: string
}

export interface ApplicationForm {
  name: string
  email: string
  phone: string
  address: string
  deliveryFrequency: string
  products: {
    productId: string
    quantity: number
  }[]
}