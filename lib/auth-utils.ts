import { getServerSession } from 'next-auth'
import bcrypt from 'bcryptjs'
import { authOptions } from './auth'
import { db } from './db'
import { UserRole } from '@prisma/client'

export async function getCurrentUser() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return null
  }

  try {
    const user = await db.user.findUnique({
      where: {
        id: session.user.id
      }
    })

    return user
  } catch (error) {
    console.error('Error fetching current user:', error)
    return null
  }
}

export async function requireAuth() {
  const user = await getCurrentUser()

  if (!user) {
    throw new Error('認証が必要です')
  }

  return user
}

export async function requireAdmin() {
  const user = await requireAuth()

  if (user.role !== UserRole.ADMIN) {
    throw new Error('管理者権限が必要です')
  }

  return user
}

export async function isAdmin(userId: string): Promise<boolean> {
  try {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: { role: true }
    })

    return user?.role === UserRole.ADMIN
  } catch (error) {
    console.error('Error checking admin status:', error)
    return false
  }
}

export async function verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
  try {
    return await bcrypt.compare(plainPassword, hashedPassword)
  } catch (error) {
    console.error('Error verifying password:', error)
    return false
  }
}

export async function hashPassword(password: string): Promise<string> {
  try {
    const saltRounds = 12
    return await bcrypt.hash(password, saltRounds)
  } catch (error) {
    console.error('Error hashing password:', error)
    throw new Error('パスワードの暗号化に失敗しました')
  }
}

export async function validateUserCredentials(email: string, password: string) {
  try {
    const user = await db.user.findUnique({
      where: { email }
    })

    if (!user || !user.isActive) {
      return null
    }

    const isValidPassword = await verifyPassword(password, user.password)

    if (!isValidPassword) {
      return null
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    }
  } catch (error) {
    console.error('Error validating user credentials:', error)
    return null
  }
}