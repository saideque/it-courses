import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { prisma } from '../lib/prisma'

const SALT_ROUNDS = 12
const RESET_EXPIRES_MS = 60 * 60 * 1000 // 1 hour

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

  /** Start a new session: the first token of a fresh token family. */
  async storeRefreshToken(userId: string, token: string, expiresAt: Date) {
    await prisma.refreshToken.create({
      data: { userId, token, expiresAt, familyId: crypto.randomUUID() },
    })
  },

  /**
   * Rotate a refresh token with reuse detection.
   * - unknown/expired token → INVALID_TOKEN
   * - a token already rotated is presented again (theft) → revoke the whole
   *   session family and throw TOKEN_REUSE
   * - otherwise tombstone the old token and issue a new one in the same family
   */
  async rotateRefreshToken(oldToken: string, newToken: string, expiresAt: Date) {
    const record = await prisma.refreshToken.findUnique({ where: { token: oldToken } })
    if (!record) throw new Error('INVALID_TOKEN')

    if (record.rotatedAt) {
      // Reuse of an already-consumed token → assume compromise, kill the family.
      if (record.familyId) {
        await prisma.refreshToken.deleteMany({ where: { familyId: record.familyId } })
      } else {
        await prisma.refreshToken.deleteMany({ where: { userId: record.userId } })
      }
      throw new Error('TOKEN_REUSE')
    }

    if (record.expiresAt < new Date()) {
      await prisma.refreshToken.delete({ where: { token: oldToken } })
      throw new Error('INVALID_TOKEN')
    }

    await prisma.$transaction([
      prisma.refreshToken.update({ where: { token: oldToken }, data: { rotatedAt: new Date() } }),
      prisma.refreshToken.create({
        data: { userId: record.userId, token: newToken, expiresAt, familyId: record.familyId },
      }),
    ])
  },

  async revokeRefreshToken(token: string) {
    await prisma.refreshToken.deleteMany({ where: { token } })
  },

  /** Create a one-hour reset token for the email, or null if no such user. */
  async createPasswordReset(email: string): Promise<string | null> {
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) return null

    const token = crypto.randomBytes(32).toString('hex')
    await prisma.passwordResetToken.create({
      data: { token, userId: user.id, expiresAt: new Date(Date.now() + RESET_EXPIRES_MS) },
    })
    return token
  },

  /** Consume a reset token: set the new password, drop tokens + sessions. */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    const record = await prisma.passwordResetToken.findUnique({ where: { token } })
    if (!record || record.expiresAt < new Date()) throw new Error('INVALID_TOKEN')

    const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS)
    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { passwordHash } }),
      prisma.passwordResetToken.deleteMany({ where: { userId: record.userId } }),
      prisma.refreshToken.deleteMany({ where: { userId: record.userId } }),
    ])
  },
}
