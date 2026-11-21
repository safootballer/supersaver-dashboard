import type { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import crypto from 'crypto'
import { prisma } from '@/lib/prisma'

function sha256(s: string) {
  return crypto.createHash('sha256').update(s).digest('hex')
}

// ─── Impersonation token helpers ────────────────────────────
// Admin → "log in as advertiser". The admin API issues a short-lived
// HMAC token; the impersonate provider verifies it (no password needed).
const IMPERSONATE_TTL_MS = 2 * 60 * 1000 // 2 minutes to complete the sign-in

export function makeImpersonateToken(advertiserId: number): string {
  const exp = Date.now() + IMPERSONATE_TTL_MS
  const payload = `${advertiserId}.${exp}`
  const sig = crypto
    .createHmac('sha256', process.env.NEXTAUTH_SECRET || 'dev-secret')
    .update(payload)
    .digest('hex')
  return `${payload}.${sig}`
}

function verifyImpersonateToken(token: string): number | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [advertiserId, exp, sig] = parts
  const expected = crypto
    .createHmac('sha256', process.env.NEXTAUTH_SECRET || 'dev-secret')
    .update(`${advertiserId}.${exp}`)
    .digest('hex')
  if (sig !== expected) return null
  if (Date.now() > Number(exp)) return null
  return Number(advertiserId)
}

export const authOptions: NextAuthOptions = {
  session: { strategy: 'jwt' },
  secret: process.env.NEXTAUTH_SECRET,
  pages: { signIn: '/login' },
  providers: [
    // Normal username/email + password login (admin OR advertiser)
    CredentialsProvider({
      id: 'credentials',
      name: 'Credentials',
      credentials: {
        username: { label: 'Email / Username', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) return null
        const hash = sha256(credentials.password)
        const id = credentials.username.trim()

        // Try admin by username
        const admin = await prisma.admin.findUnique({ where: { username: id } })
        if (admin && admin.passwordHash === hash) {
          return { id: `admin-${admin.id}`, name: admin.username, role: 'admin' } as any
        }

        // Try advertiser by email
        const adv = await prisma.advertiser.findUnique({
          where: { email: id.toLowerCase() },
        })
        if (adv && adv.passwordHash === hash) {
          if (!adv.isActive) throw new Error('Account disabled. Contact the admin.')
          return {
            id: `adv-${adv.id}`,
            name: adv.businessName,
            role: 'advertiser',
            advertiserId: adv.id,
            category: adv.category,
          } as any
        }
        return null
      },
    }),

    // Admin "log in as advertiser" (token issued by /api/impersonate)
    CredentialsProvider({
      id: 'impersonate',
      name: 'Impersonate',
      credentials: { token: { label: 'Token', type: 'text' } },
      async authorize(credentials) {
        if (!credentials?.token) return null
        const advertiserId = verifyImpersonateToken(credentials.token)
        if (!advertiserId) return null
        const adv = await prisma.advertiser.findUnique({ where: { id: advertiserId } })
        if (!adv) return null
        return {
          id: `adv-${adv.id}`,
          name: adv.businessName,
          role: 'advertiser',
          advertiserId: adv.id,
          category: adv.category,
          impersonated: true,
        } as any
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.advertiserId = (user as any).advertiserId ?? null
        token.category = (user as any).category ?? null
        token.impersonated = (user as any).impersonated ?? false
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        ;(session.user as any).role = token.role
        ;(session.user as any).advertiserId = token.advertiserId
        ;(session.user as any).category = token.category
        ;(session.user as any).impersonated = token.impersonated
      }
      return session
    },
  },
}

export { sha256 }
