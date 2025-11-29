import NextAuth from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name?: string | null
      subscription?: {
        status: string | null
        isActive: boolean
      }
    }
  }

  interface User {
    id: string
    email: string
    name?: string | null
  }
}
