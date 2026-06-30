import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma'

const SALT_ROUNDS = 12

export const authService = {
  async register(email: string, password: string) {
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) throw new Error('EMAIL_TAKEN')

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)
    const user = await prisma.user.create({
      data: { email, passwordHash },
      select: { id: true, email: true, name: true, avatarUrl: true, role: true, createdAt: true },
    })

    await prisma.userStreak.create({ data: { userId: user.id } })

    return user
  },

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) throw new Error('INVALID_CREDENTIALS')

    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) throw new Error('INVALID_CREDENTIALS')

    return { id: user.id, email: user.email, name: user.name, avatarUrl: user.avatarUrl, role: user.role }
  },

  async getById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, name: true, avatarUrl: true, role: true, createdAt: true },
    })
  },

  async updateProfile(id: string, data: { name?: string | null; avatarUrl?: string | null }) {
    return prisma.user.update({
      where: { id },
      data,
      select: { id: true, email: true, name: true, avatarUrl: true, role: true, createdAt: true },
    })
  },

  async changePassword(id: string, currentPassword: string, newPassword: string) {
    const user = await prisma.user.findUnique({ where: { id } })
    if (!user) throw new Error('USER_NOT_FOUND')

    const valid = await bcrypt.compare(currentPassword, user.passwordHash)
    if (!valid) throw new Error('INVALID_CREDENTIALS')

    const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS)
    await prisma.user.update({ where: { id }, data: { passwordHash } })
    // Invalidate existing sessions after a password change.
    await prisma.refreshToken.deleteMany({ where: { userId: id } })
  },

  async storeRefreshToken(userId: string, token: string, expiresAt: Date) {
    await prisma.refreshToken.upsert({
      where: { token },
      update: { userId, expiresAt },
      create: { userId, token, expiresAt },
    })
  },

  async rotateRefreshToken(oldToken: string, userId: string, newToken: string, expiresAt: Date) {
    await prisma.refreshToken.deleteMany({ where: { token: oldToken } })
    await prisma.refreshToken.create({ data: { userId, token: newToken, expiresAt } })
  },

  async isRefreshTokenValid(token: string): Promise<boolean> {
    const record = await prisma.refreshToken.findUnique({ where: { token } })
    if (!record) return false
    if (record.expiresAt < new Date()) {
      await prisma.refreshToken.delete({ where: { token } })
      return false
    }
    return true
  },

  async revokeRefreshToken(token: string) {
    await prisma.refreshToken.deleteMany({ where: { token } })
  },
}
